"use client";

import { useEffect, useState } from "react";
import { User as UserIcon } from "lucide-react";
import {
  ANOMALY_CATEGORIES,
  ANOMALY_SEVERITIES,
  ANOMALY_STATUSES,
  DISCREPANCY_TYPES,
  DISCREPANCY_STATUSES,
} from "@/lib/constants";

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function SettingsPage() {
  const [users, setUsers] = useState<User[]>([]);

  useEffect(() => {
    fetch("/api/users")
      .then((r) => r.json())
      .then(setUsers);
  }, []);

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-8 py-6">
          <h3 className="text-base font-semibold text-gray-900">
            System Information
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            AEM Ops Console v1.0 — Internal operations management tool
          </p>
        </div>
        <div className="grid grid-cols-2 gap-6 p-8 text-sm">
          <div>
            <p className="font-medium text-gray-500">Application</p>
            <p className="mt-1 text-gray-900">AEM Ops Console</p>
          </div>
          <div>
            <p className="font-medium text-gray-500">Version</p>
            <p className="mt-1 text-gray-900">1.0.0</p>
          </div>
          <div>
            <p className="font-medium text-gray-500">Company</p>
            <p className="mt-1 text-gray-900">AEM Fulfill</p>
          </div>
          <div>
            <p className="font-medium text-gray-500">Primary ERP</p>
            <p className="mt-1 text-gray-900">DSFulfill</p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white">
        <div className="border-b border-gray-200 px-8 py-6">
          <h3 className="text-base font-semibold text-gray-900">Team Members</h3>
          <p className="mt-1 text-sm text-gray-500">
            Users with access to the system
          </p>
        </div>
        <div className="divide-y divide-gray-100">
          {users.map((user) => (
            <div key={user.id} className="flex items-center gap-4 px-8 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100">
                <UserIcon className="h-5 w-5 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">{user.name}</p>
                <p className="text-xs text-gray-500">{user.email}</p>
              </div>
              <span className="ml-auto inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium capitalize text-gray-700">
                {user.role}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-8 py-6">
            <h3 className="text-base font-semibold text-gray-900">
              Anomaly Configuration
            </h3>
          </div>
          <div className="space-y-4 p-8 text-sm">
            <div>
              <p className="font-medium text-gray-500">Categories</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {ANOMALY_CATEGORIES.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs capitalize text-gray-700"
                  >
                    {c}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="font-medium text-gray-500">Severities</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {ANOMALY_SEVERITIES.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs capitalize text-gray-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="font-medium text-gray-500">Statuses</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {ANOMALY_STATUSES.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs capitalize text-gray-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white">
          <div className="border-b border-gray-200 px-8 py-6">
            <h3 className="text-base font-semibold text-gray-900">
              Finance Configuration
            </h3>
          </div>
          <div className="space-y-4 p-8 text-sm">
            <div>
              <p className="font-medium text-gray-500">Discrepancy Types</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {DISCREPANCY_TYPES.map((t) => (
                  <span
                    key={t}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs capitalize text-gray-700"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="font-medium text-gray-500">Statuses</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {DISCREPANCY_STATUSES.map((s) => (
                  <span
                    key={s}
                    className="rounded-full bg-gray-100 px-3 py-1 text-xs capitalize text-gray-700"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
