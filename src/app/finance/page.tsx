"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import DataTable from "@/components/ui/DataTable";
import FilterBar from "@/components/ui/FilterBar";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDate, formatCurrency } from "@/lib/utils";
import { DISCREPANCY_TYPES, DISCREPANCY_STATUSES } from "@/lib/constants";

interface Discrepancy {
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
  owner: { id: string; name: string } | null;
}

const filterConfig = [
  {
    name: "Status",
    key: "status",
    options: DISCREPANCY_STATUSES.map((s) => ({ label: s, value: s })),
  },
  {
    name: "Type",
    key: "type",
    options: DISCREPANCY_TYPES.map((t) => ({ label: t, value: t })),
  },
];

export default function FinancePage() {
  const router = useRouter();
  const [discrepancies, setDiscrepancies] = useState<Discrepancy[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<Record<string, string>>({
    status: "",
    type: "",
  });

  const fetchData = useCallback(() => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    setLoading(true);
    fetch(`/api/discrepancies?${params}`)
      .then((r) => r.json())
      .then(setDiscrepancies)
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const totalVariance = discrepancies.reduce((s, d) => s + d.variance, 0);

  const columns = [
    {
      key: "createdAt",
      header: "Date",
      render: (d: Discrepancy) => formatDate(d.createdAt),
    },
    {
      key: "orderId",
      header: "Order",
      render: (d: Discrepancy) => d.orderId || "—",
    },
    { key: "clientName", header: "Client" },
    {
      key: "discrepancyType",
      header: "Type",
      render: (d: Discrepancy) => (
        <span className="capitalize">{d.discrepancyType}</span>
      ),
    },
    {
      key: "expectedCost",
      header: "Expected",
      render: (d: Discrepancy) => formatCurrency(d.expectedCost),
    },
    {
      key: "actualCost",
      header: "Actual",
      render: (d: Discrepancy) => formatCurrency(d.actualCost),
    },
    {
      key: "variance",
      header: "Variance",
      render: (d: Discrepancy) => (
        <span className="font-semibold text-red-600">
          {formatCurrency(d.variance)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (d: Discrepancy) => <StatusBadge value={d.status} />,
    },
    {
      key: "owner",
      header: "Owner",
      render: (d: Discrepancy) => d.owner?.name || "Unassigned",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-6">
          <FilterBar
            filters={filterConfig}
            values={filters}
            onChange={(key, val) =>
              setFilters((prev) => ({ ...prev, [key]: val }))
            }
            onReset={() => setFilters({ status: "", type: "" })}
          />
          {!loading && discrepancies.length > 0 && (
            <div className="rounded-lg bg-red-50 px-4 py-2">
              <span className="text-sm text-red-700">
                Total variance:{" "}
                <span className="font-bold">
                  {formatCurrency(totalVariance)}
                </span>
              </span>
            </div>
          )}
        </div>
        <button
          onClick={() => router.push("/finance/new")}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 transition-colors"
        >
          <Plus className="h-4 w-4" />
          New Discrepancy
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        </div>
      ) : (
        <DataTable
          columns={columns}
          data={discrepancies}
          onRowClick={(d) => router.push(`/finance/${d.id}`)}
          emptyMessage="No discrepancies found. Create one to get started."
        />
      )}
    </div>
  );
}
