"use client";

import { useEffect, useState, use } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Send, User as UserIcon } from "lucide-react";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDateTime, formatCurrency } from "@/lib/utils";
import { DISCREPANCY_STATUSES } from "@/lib/constants";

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

interface DiscrepancyDetail {
  id: string;
  createdAt: string;
  orderId: string | null;
  clientName: string;
  supplierName: string | null;
  discrepancyType: string;
  expectedCost: number;
  actualCost: number;
  variance: number;
  status: string;
  ownerId: string | null;
  owner: User | null;
  rootCause: string | null;
  recoveryAction: string | null;
  resolvedAt: string | null;
  notes: Note[];
}

export default function DiscrepancyDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();
  const [disc, setDisc] = useState<DiscrepancyDetail | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [noteText, setNoteText] = useState("");
  const [editMode, setEditMode] = useState(false);
  const [editForm, setEditForm] = useState<Record<string, string>>({});

  useEffect(() => {
    Promise.all([
      fetch(`/api/discrepancies/${id}`).then((r) => r.json()),
      fetch("/api/users").then((r) => r.json()),
    ]).then(([discData, usersData]) => {
      setDisc(discData);
      setUsers(usersData);
      setLoading(false);
    });
  }, [id]);

  const handleStatusChange = async (newStatus: string) => {
    setSaving(true);
    const res = await fetch(`/api/discrepancies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: newStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      setDisc((prev) => (prev ? { ...prev, ...updated } : prev));
    }
    setSaving(false);
  };

  const handleAssign = async (userId: string) => {
    const res = await fetch(`/api/discrepancies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ownerId: userId || null }),
    });
    if (res.ok) {
      const updated = await res.json();
      setDisc((prev) =>
        prev ? { ...prev, ownerId: updated.ownerId, owner: updated.owner } : prev
      );
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim() || !users[0]) return;
    const res = await fetch(`/api/discrepancies/${id}/notes`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authorId: users[0].id, content: noteText }),
    });
    if (res.ok) {
      const note = await res.json();
      setDisc((prev) =>
        prev ? { ...prev, notes: [note, ...prev.notes] } : prev
      );
      setNoteText("");
    }
  };

  const handleSaveEdit = async () => {
    setSaving(true);
    const res = await fetch(`/api/discrepancies/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(editForm),
    });
    if (res.ok) {
      const updated = await res.json();
      setDisc((prev) => (prev ? { ...prev, ...updated } : prev));
      setEditMode(false);
    }
    setSaving(false);
  };

  const startEdit = () => {
    if (!disc) return;
    setEditForm({
      rootCause: disc.rootCause || "",
      recoveryAction: disc.recoveryAction || "",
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

  if (!disc) return <p>Discrepancy not found.</p>;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <button
        onClick={() => router.push("/finance")}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Finance
      </button>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="flex items-start justify-between border-b border-gray-200 px-8 py-6">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-lg font-semibold text-gray-900">
                {disc.clientName}
              </h2>
              <StatusBadge value={disc.status} />
            </div>
            <p className="mt-1 text-sm text-gray-500">
              {disc.discrepancyType} &middot; Created{" "}
              {formatDateTime(disc.createdAt)}
              {disc.resolvedAt && (
                <span>
                  {" "}
                  &middot; Resolved {formatDateTime(disc.resolvedAt)}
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
                <p className="mt-1 text-gray-900">{disc.orderId || "—"}</p>
              </div>
              <div>
                <p className="font-medium text-gray-500">Supplier</p>
                <p className="mt-1 text-gray-900">
                  {disc.supplierName || "—"}
                </p>
              </div>
              <div>
                <p className="font-medium text-gray-500">Type</p>
                <p className="mt-1 capitalize text-gray-900">
                  {disc.discrepancyType}
                </p>
              </div>
            </div>

            <div className="rounded-lg bg-gray-50 p-6">
              <h4 className="text-sm font-semibold text-gray-700 mb-4">
                Financial Summary
              </h4>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase">
                    Expected
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {formatCurrency(disc.expectedCost)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase">
                    Actual
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-900">
                    {formatCurrency(disc.actualCost)}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-medium text-gray-500 uppercase">
                    Variance
                  </p>
                  <p className="mt-1 text-xl font-bold text-red-600">
                    {formatCurrency(disc.variance)}
                  </p>
                </div>
              </div>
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
                  {disc.rootCause || "Not identified yet"}
                </p>
              )}
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">
                Recovery Action
              </p>
              {editMode ? (
                <textarea
                  rows={2}
                  value={editForm.recoveryAction}
                  onChange={(e) =>
                    setEditForm((p) => ({
                      ...p,
                      recoveryAction: e.target.value,
                    }))
                  }
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              ) : (
                <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                  {disc.recoveryAction || "—"}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm font-medium text-gray-500">Status</p>
              <select
                value={disc.status}
                onChange={(e) => handleStatusChange(e.target.value)}
                disabled={saving}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
              >
                {DISCREPANCY_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-500">Owner</p>
              <select
                value={disc.ownerId || ""}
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
            {disc.notes.length === 0 ? (
              <p className="text-sm text-gray-500">No notes yet.</p>
            ) : (
              disc.notes.map((note) => (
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
