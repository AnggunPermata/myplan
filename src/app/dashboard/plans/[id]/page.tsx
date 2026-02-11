"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Modal } from "@/components/ui/modal";
import { TaskSection } from "@/components/plans/task-section";
import { RewardSection } from "@/components/plans/reward-section";

interface Task {
  id: string;
  title: string;
  description: string | null;
  targetType: "NUMBER" | "CHECKBOX" | "PERCENT";
  targetValue: number;
  currentValue: number;
  weight: number;
  allowOverachieve: boolean;
  dueDate: string | null;
}

interface RewardTrigger {
  id: string;
  triggeredAt: string;
}

interface RewardRule {
  id: string;
  thresholdPercent: number;
  rewardText: string;
  scheduleType: string;
  intervalDays: number | null;
  dayOfWeek: number | null;
  dayOfMonth: number | null;
  monthOfYear: number | null;
  intervalYears: number | null;
  triggers: RewardTrigger[];
}

interface PlanDetail {
  id: string;
  title: string;
  description: string | null;
  status: string;
  progress: number;
  startDate: string;
  endDate: string | null;
  tasks: Task[];
  rewards: RewardRule[];
}

export default function PlanDetailPage() {
  const params = useParams();
  const router = useRouter();
  const planId = params.id as string;

  const [plan, setPlan] = useState<PlanDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [editEnd, setEditEnd] = useState("");

  const loadPlan = useCallback(async () => {
    try {
      const res = await fetch(`/api/plans/${planId}`);
      if (!res.ok) {
        router.push("/dashboard");
        return;
      }
      const data = await res.json();
      setPlan(data);
    } catch {
      /* empty */
    } finally {
      setLoading(false);
    }
  }, [planId, router]);

  useEffect(() => {
    loadPlan();
  }, [loadPlan]);

  async function handleEditSave() {
    await fetch(`/api/plans/${planId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: editTitle,
        description: editDesc || null,
        status: editStatus,
        endDate: editEnd || null,
      }),
    });
    setEditMode(false);
    loadPlan();
  }

  function openEdit() {
    if (!plan) return;
    setEditTitle(plan.title);
    setEditDesc(plan.description || "");
    setEditStatus(plan.status);
    setEditEnd(plan.endDate ? plan.endDate.split("T")[0] : "");
    setEditMode(true);
  }

  if (loading) {
    return <div className="text-center py-12 text-gray-400">Memuat...</div>;
  }

  if (!plan) {
    return <div className="text-center py-12 text-gray-400">Plan tidak ditemukan</div>;
  }

  return (
    <div>
      {/* Header */}
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="text-sm text-gray-500 hover:text-primary-600 mb-2 inline-block"
        >
          &larr; Kembali ke Dashboard
        </Link>
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-bold truncate">{plan.title}</h1>
              <span
                className={`text-xs px-2 py-0.5 rounded-full font-medium ${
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
              <p className="text-gray-500 mt-1">{plan.description}</p>
            )}
          </div>
          <button
            onClick={openEdit}
            className="ml-4 px-3 py-1.5 text-sm border rounded-lg text-gray-600 hover:bg-gray-50 transition"
          >
            Edit Plan
          </button>
        </div>
      </div>

      {/* Overall Progress */}
      <div className="bg-white rounded-xl border p-5 mb-6">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold">Progress Total</h2>
          <span className="text-2xl font-bold text-primary-600">
            {plan.progress.toFixed(1)}%
          </span>
        </div>
        <ProgressBar value={plan.progress} size="lg" showLabel={false} />
        <p className="text-sm text-gray-400 mt-2">
          {plan.tasks.length} task &bull; weighted average
          {plan.endDate && (
            <>
              {" "}
              &bull; Target:{" "}
              {new Date(plan.endDate).toLocaleDateString("id-ID")}
            </>
          )}
        </p>
      </div>

      {/* Tasks */}
      <TaskSection
        planId={planId}
        tasks={plan.tasks}
        onRefresh={loadPlan}
      />

      {/* Rewards */}
      <RewardSection
        planId={planId}
        rewards={plan.rewards}
        planProgress={plan.progress}
        onRefresh={loadPlan}
      />

      {/* Edit Plan Modal */}
      <Modal
        open={editMode}
        onClose={() => setEditMode(false)}
        title="Edit Plan"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Judul
            </label>
            <input
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deskripsi
            </label>
            <textarea
              value={editDesc}
              onChange={(e) => setEditDesc(e.target.value)}
              rows={3}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <select
              value={editStatus}
              onChange={(e) => setEditStatus(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            >
              <option value="ACTIVE">Active</option>
              <option value="ARCHIVED">Archived</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Target Selesai
            </label>
            <input
              type="date"
              value={editEnd}
              onChange={(e) => setEditEnd(e.target.value)}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              onClick={() => setEditMode(false)}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition"
            >
              Batal
            </button>
            <button
              onClick={handleEditSave}
              className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 transition"
            >
              Simpan
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
