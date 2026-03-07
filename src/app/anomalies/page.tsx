"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import FilterBar from "@/components/ui/FilterBar";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDate } from "@/lib/utils";
import {
  ANOMALY_CATEGORIES,
  ANOMALY_SEVERITIES,
  ANOMALY_STATUSES,
} from "@/lib/constants";

interface Anomaly {
  id: string;
  createdAt: string;
  orderId: string | null;
  clientName: string;
  sku: string | null;
  supplierName: string | null;
  category: string;
  severity: string;
  status: string;
  description: string;
  assignedTo: { id: string; name: string } | null;
}

const filterConfig = [
  {
    name: "Status",
    key: "status",
    options: ANOMALY_STATUSES.map((s) => ({ label: s, value: s })),
  },
  {
    name: "Category",
    key: "category",
    options: ANOMALY_CATEGORIES.map((c) => ({ label: c, value: c })),
  },
  {
    name: "Severity",
    key: "severity",
    options: ANOMALY_SEVERITIES.map((s) => ({ label: s, value: s })),
  },
];

export default function AnomaliesPage() {
  const router = useRouter();
  const [anomalies, setAnomalies] = useState<Anomaly[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Record<string, string>>({
    status: "",
    category: "",
    severity: "",
  });

  const fetchData = useCallback(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setLoading(true);
    fetch(`/api/anomalies?${params}`)
      .then((r) => r.json())
      .then(setAnomalies)
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const columns = [
    {
      key: "createdAt",
      header: "Date",
      render: (a: Anomaly) => formatDate(a.createdAt),
    },
    {
      key: "orderId",
      header: "Order",
      render: (a: Anomaly) => a.orderId || "—",
    },
    { key: "clientName", header: "Client" },
    {
      key: "category",
      header: "Category",
      render: (a: Anomaly) => (
        <span className="capitalize">{a.category}</span>
      ),
    },
    {
      key: "severity",
      header: "Severity",
      render: (a: Anomaly) => <StatusBadge value={a.severity} type="severity" />,
    },
    {
      key: "status",
      header: "Status",
      render: (a: Anomaly) => <StatusBadge value={a.status} />,
    },
    {
      key: "assignedTo",
      header: "Assigned To",
      render: (a: Anomaly) => a.assignedTo?.name || "Unassigned",
    },
    {
      key: "description",
      header: "Description",
      render: (a: Anomaly) => (
        <span className="block max-w-xs truncate">{a.description}</span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <FilterBar
          filters={filterConfig}
          values={filters}
          onChange={(key, val) =>
            setFilters((prev) => ({ ...prev, [key]: val }))
          }
          onReset={() =>
            setFilters({ status: "", category: "", severity: "" })
          }
        />
        <button
          onClick={() => router.push("/anomalies/new")}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Anomaly
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={anomalies}
          onRowClick={(a) => router.push(`/anomalies/${a.id}`)}
          emptyMessage="No anomalies found. Create one to get started."
        />
      )}
    </div>
  );
}
