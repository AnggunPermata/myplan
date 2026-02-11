"use client";

import { useState } from "react";
import { Modal } from "@/components/ui/modal";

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

interface RewardSectionProps {
  planId: string;
  rewards: RewardRule[];
  planProgress: number;
  onRefresh: () => void;
}

const SCHEDULE_LABELS: Record<string, string> = {
  ON_THRESHOLD: "Saat mencapai threshold",
  DAILY: "Harian",
  EVERY_N_DAYS: "Setiap N hari",
  WEEKLY: "Mingguan",
  MONTHLY: "Bulanan",
  YEARLY: "Tahunan",
  MULTI_YEAR: "Multi-tahun",
};

const DAY_NAMES = [
  "Minggu",
  "Senin",
  "Selasa",
  "Rabu",
  "Kamis",
  "Jumat",
  "Sabtu",
];

export function RewardSection({
  planId,
  rewards,
  planProgress,
  onRefresh,
}: RewardSectionProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    thresholdPercent: 50,
    rewardText: "",
    scheduleType: "ON_THRESHOLD",
    intervalDays: 7,
    dayOfWeek: 1,
    dayOfMonth: 1,
    monthOfYear: 1,
    intervalYears: 1,
  });
  const [saving, setSaving] = useState(false);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    await fetch(`/api/plans/${planId}/rewards`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        thresholdPercent: form.thresholdPercent,
        rewardText: form.rewardText,
        scheduleType: form.scheduleType,
        intervalDays:
          form.scheduleType === "EVERY_N_DAYS" ? form.intervalDays : null,
        dayOfWeek: form.scheduleType === "WEEKLY" ? form.dayOfWeek : null,
        dayOfMonth: form.scheduleType === "MONTHLY" ? form.dayOfMonth : null,
        monthOfYear: form.scheduleType === "YEARLY" ? form.monthOfYear : null,
        intervalYears:
          form.scheduleType === "MULTI_YEAR" ? form.intervalYears : null,
      }),
    });

    setSaving(false);
    setShowAdd(false);
    setForm({
      thresholdPercent: 50,
      rewardText: "",
      scheduleType: "ON_THRESHOLD",
      intervalDays: 7,
      dayOfWeek: 1,
      dayOfMonth: 1,
      monthOfYear: 1,
      intervalYears: 1,
    });
    onRefresh();
  }

  async function handleDelete(rewardId: string) {
    if (!confirm("Hapus reward ini?")) return;
    await fetch(`/api/plans/${planId}/rewards/${rewardId}`, {
      method: "DELETE",
    });
    onRefresh();
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Rewards ({rewards.length})</h2>
        <button
          onClick={() => setShowAdd(true)}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          + Tambah Reward
        </button>
      </div>

      {rewards.length === 0 ? (
        <div className="bg-white rounded-xl border p-8 text-center text-gray-400">
          Belum ada reward. Motivasi diri dengan menambahkan reward!
        </div>
      ) : (
        <div className="space-y-3">
          {rewards.map((reward) => {
            const earned =
              reward.scheduleType === "ON_THRESHOLD" &&
              reward.triggers.length > 0;
            const unlocked = planProgress >= reward.thresholdPercent;

            return (
              <div
                key={reward.id}
                className={`bg-white rounded-xl border p-4 ${earned ? "border-green-300 bg-green-50/50" : ""}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-lg ${earned ? "opacity-100" : unlocked ? "opacity-80" : "opacity-30"}`}
                      >
                        {earned ? "🏆" : "🎁"}
                      </span>
                      <h3
                        className={`font-medium ${earned ? "text-green-700" : ""}`}
                      >
                        {reward.rewardText}
                      </h3>
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      <span>Threshold: {reward.thresholdPercent}%</span>
                      <span>
                        {SCHEDULE_LABELS[reward.scheduleType] ||
                          reward.scheduleType}
                      </span>
                      {reward.scheduleType === "EVERY_N_DAYS" &&
                        reward.intervalDays && (
                          <span>setiap {reward.intervalDays} hari</span>
                        )}
                      {reward.scheduleType === "WEEKLY" &&
                        reward.dayOfWeek !== null && (
                          <span>hari {DAY_NAMES[reward.dayOfWeek]}</span>
                        )}
                      {reward.scheduleType === "MONTHLY" &&
                        reward.dayOfMonth && (
                          <span>tanggal {reward.dayOfMonth}</span>
                        )}
                    </div>
                    {earned && (
                      <p className="text-xs text-green-600 mt-1">
                        Earned on{" "}
                        {new Date(
                          reward.triggers[0].triggeredAt
                        ).toLocaleDateString("id-ID")}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(reward.id)}
                    className="text-xs text-gray-300 hover:text-red-500 ml-3"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        title="Tambah Reward"
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Reward *
            </label>
            <input
              type="text"
              value={form.rewardText}
              onChange={(e) => setForm({ ...form, rewardText: e.target.value })}
              required
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              placeholder="Contoh: Nonton film, beli kopi..."
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Threshold (%)
              </label>
              <input
                type="number"
                value={form.thresholdPercent}
                onChange={(e) =>
                  setForm({
                    ...form,
                    thresholdPercent: Number(e.target.value),
                  })
                }
                min={0}
                max={100}
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Jadwal
              </label>
              <select
                value={form.scheduleType}
                onChange={(e) =>
                  setForm({ ...form, scheduleType: e.target.value })
                }
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                <option value="ON_THRESHOLD">Saat Threshold</option>
                <option value="DAILY">Harian</option>
                <option value="EVERY_N_DAYS">Setiap N Hari</option>
                <option value="WEEKLY">Mingguan</option>
                <option value="MONTHLY">Bulanan</option>
                <option value="YEARLY">Tahunan</option>
                <option value="MULTI_YEAR">Multi-Tahun</option>
              </select>
            </div>
          </div>

          {form.scheduleType === "EVERY_N_DAYS" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Interval (hari)
              </label>
              <input
                type="number"
                value={form.intervalDays}
                onChange={(e) =>
                  setForm({ ...form, intervalDays: Number(e.target.value) })
                }
                min={1}
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              />
            </div>
          )}

          {form.scheduleType === "WEEKLY" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hari
              </label>
              <select
                value={form.dayOfWeek}
                onChange={(e) =>
                  setForm({ ...form, dayOfWeek: Number(e.target.value) })
                }
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              >
                {DAY_NAMES.map((name, i) => (
                  <option key={i} value={i}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {form.scheduleType === "MONTHLY" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tanggal
              </label>
              <input
                type="number"
                value={form.dayOfMonth}
                onChange={(e) =>
                  setForm({ ...form, dayOfMonth: Number(e.target.value) })
                }
                min={1}
                max={31}
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              />
            </div>
          )}

          {form.scheduleType === "YEARLY" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Bulan
              </label>
              <input
                type="number"
                value={form.monthOfYear}
                onChange={(e) =>
                  setForm({ ...form, monthOfYear: Number(e.target.value) })
                }
                min={1}
                max={12}
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              />
            </div>
          )}

          {form.scheduleType === "MULTI_YEAR" && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Interval (tahun)
              </label>
              <input
                type="number"
                value={form.intervalYears}
                onChange={(e) =>
                  setForm({ ...form, intervalYears: Number(e.target.value) })
                }
                min={1}
                className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 transition"
            >
              {saving ? "Menyimpan..." : "Tambah Reward"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
