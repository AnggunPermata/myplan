"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Modal } from "@/components/ui/modal";

interface PlanItem {
  id: string;
  title: string;
  description: string | null;
  status: string;
  progress: number;
  taskCount: number;
  startDate: string;
  endDate: string | null;
}

export default function DashboardPage() {
  const [plans, setPlans] = useState<PlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [endDate, setEndDate] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");

  async function loadPlans() {
    try {
      const res = await fetch("/api/plans");
      const data = await res.json();
      setPlans(data);
    } catch {
      /* empty */
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPlans();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError("");

    try {
      const res = await fetch("/api/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description: description || null,
          endDate: endDate || null,
        }),
      });

      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Gagal membuat plan");
        setCreating(false);
        return;
      }

      setTitle("");
      setDescription("");
      setEndDate("");
      setShowCreate(false);
      loadPlans();
    } catch {
      setError("Terjadi kesalahan");
    } finally {
      setCreating(false);
    }
  }

  async function handleDelete(planId: string, planTitle: string) {
    if (!confirm(`Hapus plan "${planTitle}"? Semua task dan reward juga akan dihapus.`))
      return;

    await fetch(`/api/plans/${planId}`, { method: "DELETE" });
    loadPlans();
  }

  const activePlans = plans.filter((p) => p.status === "ACTIVE");
  const archivedPlans = plans.filter((p) => p.status !== "ACTIVE");

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Plans</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition"
        >
          + Plan Baru
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Memuat...</div>
      ) : plans.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-gray-400 text-lg mb-4">Belum ada plan</p>
          <button
            onClick={() => setShowCreate(true)}
            className="px-6 py-2.5 bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition"
          >
            Buat Plan Pertamamu
          </button>
        </div>
      ) : (
        <>
          {activePlans.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
              {activePlans.map((plan) => (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  onDelete={() => handleDelete(plan.id, plan.title)}
                />
              ))}
            </div>
          )}

          {archivedPlans.length > 0 && (
            <>
              <h2 className="text-lg font-semibold text-gray-500 mb-3">
                Archived / Completed
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {archivedPlans.map((plan) => (
                  <PlanCard
                    key={plan.id}
                    plan={plan}
                    onDelete={() => handleDelete(plan.id, plan.title)}
                  />
                ))}
              </div>
            </>
          )}
        </>
      )}

      <Modal
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Buat Plan Baru"
      >
        {error && (
          <div className="mb-3 p-2 bg-red-50 text-red-700 text-sm rounded">
            {error}
          </div>
        )}
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Judul Plan *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              placeholder="Contoh: Belajar React"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deskripsi
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              placeholder="Deskripsi singkat plan..."
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Target Selesai
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={creating}
              className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 transition"
            >
              {creating ? "Membuat..." : "Buat Plan"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function PlanCard({
  plan,
  onDelete,
}: {
  plan: PlanItem;
  onDelete: () => void;
}) {
  return (
    <div className="bg-white rounded-xl border shadow-sm p-5 hover:shadow-md transition group">
      <div className="flex items-start justify-between">
        <Link
          href={`/dashboard/plans/${plan.id}`}
          className="flex-1 min-w-0"
        >
          <h3 className="font-semibold text-gray-900 truncate group-hover:text-primary-600 transition">
            {plan.title}
          </h3>
        </Link>
        <span
          className={`ml-2 text-xs px-2 py-0.5 rounded-full font-medium ${
            plan.status === "ACTIVE"
              ? "bg-green-100 text-green-700"
              : plan.status === "COMPLETED"
                ? "bg-blue-100 text-blue-700"
                : "bg-gray-100 text-gray-600"
          }`}
        >
          {plan.status.toLowerCase()}
        </span>
      </div>
      {plan.description && (
        <p className="text-sm text-gray-500 mt-1 line-clamp-2">
          {plan.description}
        </p>
      )}
      <div className="mt-4">
        <ProgressBar value={plan.progress} size="sm" />
      </div>
      <div className="mt-3 flex items-center justify-between text-xs text-gray-400">
        <span>{plan.taskCount} task</span>
        <button
          onClick={(e) => {
            e.preventDefault();
            onDelete();
          }}
          className="text-gray-300 hover:text-red-500 transition"
        >
          Hapus
        </button>
      </div>
    </div>
  );
}
