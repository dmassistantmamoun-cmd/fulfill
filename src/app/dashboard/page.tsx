"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle,
  DollarSign,
  TrendingDown,
} from "lucide-react";
import KpiCard from "@/components/ui/KpiCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/utils";

interface DashboardData {
  openAnomalies: number;
  resolvedThisWeek: number;
  openDiscrepancies: number;
  totalVariance: number;
  recentAnomalies: Array<{
    id: string;
    orderId: string | null;
    clientName: string;
    category: string;
    severity: string;
    status: string;
    createdAt: string;
    assignedTo: { name: string } | null;
  }>;
  recentDiscrepancies: Array<{
    id: string;
    orderId: string | null;
    clientName: string;
    discrepancyType: string;
    variance: number;
    status: string;
    createdAt: string;
    owner: { name: string } | null;
  }>;
  anomalyStatusDistribution: Array<{ status: string; count: number }>;
  discrepancyStatusDistribution: Array<{ status: string; count: number }>;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard
          title="Open Anomalies"
          value={data.openAnomalies}
          icon={AlertTriangle}
          iconColor="bg-red-100 text-red-600"
        />
        <KpiCard
          title="Resolved This Week"
          value={data.resolvedThisWeek}
          icon={CheckCircle}
          iconColor="bg-green-100 text-green-600"
        />
        <KpiCard
          title="Open Discrepancies"
          value={data.openDiscrepancies}
          icon={DollarSign}
          iconColor="bg-yellow-100 text-yellow-600"
        />
        <KpiCard
          title="Total Variance"
          value={formatCurrency(data.totalVariance)}
          icon={TrendingDown}
          iconColor="bg-orange-100 text-orange-600"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <h3 className="text-sm font-semibold text-gray-900">
              Anomaly Status Distribution
            </h3>
          </div>
          <div className="p-6">
            {data.anomalyStatusDistribution.length === 0 ? (
              <p className="text-sm text-gray-500">No anomalies yet</p>
            ) : (
              <div className="space-y-3">
                {data.anomalyStatusDistribution.map((item) => {
                  const total = data.anomalyStatusDistribution.reduce(
                    (s, i) => s + i.count,
                    0
                  );
                  const pct = total > 0 ? (item.count / total) * 100 : 0;
                  return (
                    <div key={item.status} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <StatusBadge value={item.status} />
                        <span className="font-medium text-gray-700">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100">
                        <div
                          className="h-2 rounded-full bg-indigo-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <h3 className="text-sm font-semibold text-gray-900">
              Discrepancy Status Distribution
            </h3>
          </div>
          <div className="p-6">
            {data.discrepancyStatusDistribution.length === 0 ? (
              <p className="text-sm text-gray-500">No discrepancies yet</p>
            ) : (
              <div className="space-y-3">
                {data.discrepancyStatusDistribution.map((item) => {
                  const total = data.discrepancyStatusDistribution.reduce(
                    (s, i) => s + i.count,
                    0
                  );
                  const pct = total > 0 ? (item.count / total) * 100 : 0;
                  return (
                    <div key={item.status} className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <StatusBadge value={item.status} />
                        <span className="font-medium text-gray-700">
                          {item.count}
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-gray-100">
                        <div
                          className="h-2 rounded-full bg-indigo-500 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <h3 className="text-sm font-semibold text-gray-900">
              Recent Anomalies
            </h3>
            <Link
              href="/anomalies"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {data.recentAnomalies.length === 0 ? (
              <p className="p-6 text-sm text-gray-500">No anomalies yet</p>
            ) : (
              data.recentAnomalies.map((a) => (
                <Link
                  key={a.id}
                  href={`/anomalies/${a.id}`}
                  className="flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {a.clientName}
                      {a.orderId && (
                        <span className="ml-2 text-gray-500">
                          #{a.orderId}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      {a.category} &middot; {formatDate(a.createdAt)}
                    </p>
                  </div>
                  <div className="ml-4 flex items-center gap-2">
                    <StatusBadge value={a.severity} type="severity" />
                    <StatusBadge value={a.status} />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
            <h3 className="text-sm font-semibold text-gray-900">
              Recent Discrepancies
            </h3>
            <Link
              href="/finance"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-800"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {data.recentDiscrepancies.length === 0 ? (
              <p className="p-6 text-sm text-gray-500">
                No discrepancies yet
              </p>
            ) : (
              data.recentDiscrepancies.map((d) => (
                <Link
                  key={d.id}
                  href={`/finance/${d.id}`}
                  className="flex items-center justify-between px-6 py-3 hover:bg-gray-50 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-gray-900">
                      {d.clientName}
                      {d.orderId && (
                        <span className="ml-2 text-gray-500">
                          #{d.orderId}
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-gray-500">
                      {d.discrepancyType} &middot; {formatDate(d.createdAt)}
                    </p>
                  </div>
                  <div className="ml-4 flex items-center gap-2">
                    <span className="text-sm font-semibold text-red-600">
                      {formatCurrency(d.variance)}
                    </span>
                    <StatusBadge value={d.status} />
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
