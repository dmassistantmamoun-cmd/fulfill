"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Send, User as UserIcon } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import {
  ANOMALY_STATUSES,
  ANOMALY_SEVERITIES,
  ANOMALY_CATEGORIES,
} from "@/lib/constants";

interface User {
  id: string;
  name: string;
  email?: string;
}

interface Note {
  id: string;
  content: string;
  createdAt: string;
  author: { id: string; name: string };
}

interface AnomalyDetail {
  id: string;
  createdAt: string;
  orderId: string | null;
  clientName: string;
  sku: string | null;
  supplierName: string | null;
  category: string;
  subcategory: string | null;
  severity: string;
  description: string;
  rootCause: string | null;
  status: string;
  assignedToId: string | null;
  assignedTo: User | null;
  correctiveAction: string | null;
  preventiveAction: string | null;
  resolvedAt: string | null;
  notes: Note[];
}

export default function AnomalyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [anomaly, setAnomaly] = useState<AnomalyDetail | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([
      fetch(`/api/anomalies/${id}`).then((r) => r.json()),
      fetch("/api/users").then((r) => r.json()),
    ]).then(([anomalyData, usersData]) => {
      setAnomaly(anomalyData);
      setUsers(usersData);
      setLoading(false);
    });
  }, [id]);

  const handleStatusChange = async (newStatus: string) => {
    setSaving(true);
    const res = await fetch(`/api/anomalies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      setAnomaly((prev) => (prev ? { ...prev, ...updated } : prev));
    }
    setSaving(false);
  };

  const handleAssign = async (userId: string) => {
    const res = await fetch(`/api/anomalies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ assignedToId: userId || null }),
    });
    if (res.ok) {
      const updated = await res.json();
      setAnomaly((prev) =>
        prev ? { ...prev, assignedToId: updated.assignedToId, assignedTo: updated.assignedTo } : prev
      );
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim() || !users[0]) return;
    const res = await fetch(`/api/anomalies/${id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authorId: users[0].id, content: noteText }),
    });
    if (res.ok) {
      const note = await res.json();
      setAnomaly((prev) =>
        prev ? { ...prev, notes: [note, ...prev.notes] } : prev
      );
      setNoteText("");
    }
  };

  const handleSaveEdit = async () => {
    setSaving(true);
    const res = await fetch(`/api/anomalies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    if (res.ok) {
      const updated = await res.json();
      setAnomaly((prev) => (prev ? { ...prev, ...updated } : prev));
      setEditMode(false);
    }
    setSaving(false);
  };

  const startEdit = () => {
    if (!anomaly) return;
    setEditForm({
      rootCause: anomaly.rootCause || "",
      correctiveAction: anomaly.correctiveAction || "",
      preventiveAction: anomaly.preventiveAction || "",
      category: anomaly.category,
      severity: anomaly.severity,
    });
    setEditMode(true);
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  if (!anomaly) return <p>Anomaly not found.</p>;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        onClick={() => router.push("/anomalies")}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Anomalies
      </button>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-start justify-between border-b border-gray-200 px-8 py-6">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-gray-900">
                {anomaly.clientName}
              </h2>
              <StatusBadge value={anomaly.severity} type="severity" />
              <StatusBadge value={anomaly.status} />
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Created {formatDateTime(anomaly.createdAt)}
              {anomaly.resolvedAt && (
                <span>
                  {" "}
                  &middot; Resolved {formatDateTime(anomaly.resolvedAt)}
                </span>
              )}
            </p>
          </div>
          <div className="flex gap-2">
            {!editMode ? (
              <button
                onClick={startEdit}
                className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Edit
              </button>
            ) : (
              <>
                <button
                  onClick={() => setEditMode(false)}
                  className="rounded-lg border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={saving}
                  className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  Save
                </button>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 p-8 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="font-medium text-gray-500">Order ID</p>
                <p className="mt-1 text-gray-900">
                  {anomaly.orderId || "—"}
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-500">SKU</p>
                <p className="mt-1 text-gray-900">{anomaly.sku || "—"}</p>
              </div>
              <div>
                <p className="font-medium text-gray-500">Supplier</p>
                <p className="mt-1 text-gray-900">
                  {anomaly.supplierName || "—"}
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-500">Category</p>
                {editMode ? (
                  <select
                    value={editForm.category}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, category: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1 text-sm"
                  >
                    {ANOMALY_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                ) : (
                  <p className="mt-1 capitalize text-gray-900">
                    {anomaly.category}
                    {anomaly.subcategory && ` / ${anomaly.subcategory}`}
                  </p>
                )}
              </div>
              <div>
                <p className="font-medium text-gray-500">Severity</p>
                {editMode ? (
                  <select
                    value={editForm.severity}
                    onChange={(e) =>
                      setEditForm((p) => ({ ...p, severity: e.target.value }))
                    }
                    className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1 text-sm"
                  >
                    {ANOMALY_SEVERITIES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="mt-1">
                    <StatusBadge value={anomaly.severity} type="severity" />
                  </div>
                )}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Description</p>
              <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                {anomaly.description}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Root Cause</p>
              {editMode ? (
                <textarea
                  rows={2}
                  value={editForm.rootCause}
                  onChange={(e) =>
                    setEditForm((p) => ({ ...p, rootCause: e.target.value }))
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              ) : (
                <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                  {anomaly.rootCause || "Not identified yet"}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Corrective Action
                </p>
                {editMode ? (
                  <textarea
                    rows={2}
                    value={editForm.correctiveAction}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        correctiveAction: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                ) : (
                  <p className="mt-1 text-sm text-gray-900">
                    {anomaly.correctiveAction || "—"}
                  </p>
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">
                  Preventive Action
                </p>
                {editMode ? (
                  <textarea
                    rows={2}
                    value={editForm.preventiveAction}
                    onChange={(e) =>
                      setEditForm((p) => ({
                        ...p,
                        preventiveAction: e.target.value,
                      }))
                    }
                    className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                ) : (
                  <p className="mt-1 text-sm text-gray-900">
                    {anomaly.preventiveAction || "—"}
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm font-medium text-gray-500">Status</p>
              <select
                value={anomaly.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={saving}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {ANOMALY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Assigned To</p>
              <select
                value={anomaly.assignedToId || ""}
                onChange={(e) => handleAssign(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                <option value="">Unassigned</option>
                {users.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-8 py-4">
          <h3 className="text-sm font-semibold text-gray-900">Notes</h3>
        </div>
        <div className="p-8">
          <div className="flex gap-3">
            <textarea
              rows={2}
              value={noteText}
              onChange={(e) => setNoteText(e.target.value)}
              placeholder="Add a note..."
              className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <button
              onClick={handleAddNote}
              disabled={!noteText.trim()}
              className="self-end rounded-lg bg-indigo-600 p-2.5 text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 space-y-4">
            {anomaly.notes.length === 0 ? (
              <p className="text-sm text-gray-500">No notes yet.</p>
            ) : (
              anomaly.notes.map((note) => (
                <div
                  key={note.id}
                  className="rounded-lg border border-gray-100 bg-gray-50 p-4"
                >
                  <div className="flex items-center gap-2">
                    <div className="flex h-6 w-6 items-center justify-center rounded-full bg-indigo-100">
                      <UserIcon className="h-3.5 w-3.5 text-indigo-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {note.author.name}
                    </span>
                    <span className="text-xs text-gray-400">
                      {formatDateTime(note.createdAt)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">
                    {note.content}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
