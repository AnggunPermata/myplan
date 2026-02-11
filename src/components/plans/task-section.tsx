"use client";

import { useState } from "react";
import { ProgressBar } from "@/components/ui/progress-bar";
import { Modal } from "@/components/ui/modal";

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

interface TaskSectionProps {
  planId: string;
  tasks: Task[];
  onRefresh: () => void;
}

function calcTaskPct(task: Task): number {
  if (task.targetType === "CHECKBOX") return task.currentValue >= 1 ? 100 : 0;
  if (task.targetType === "NUMBER") {
    if (task.targetValue <= 0) return 0;
    return Math.min(task.currentValue / task.targetValue, 1) * 100;
  }
  return Math.min(Math.max(task.currentValue, 0), 100);
}

export function TaskSection({ planId, tasks, onRefresh }: TaskSectionProps) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [form, setForm] = useState({
    title: "",
    description: "",
    targetType: "NUMBER" as "NUMBER" | "CHECKBOX" | "PERCENT",
    targetValue: 10,
    weight: 1,
    allowOverachieve: false,
    dueDate: "",
  });
  const [saving, setSaving] = useState(false);

  function resetForm() {
    setForm({
      title: "",
      description: "",
      targetType: "NUMBER",
      targetValue: 10,
      weight: 1,
      allowOverachieve: false,
      dueDate: "",
    });
  }

  async function handleAddTask(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);

    await fetch(`/api/plans/${planId}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        description: form.description || null,
        targetType: form.targetType,
        targetValue: form.targetType === "CHECKBOX" ? 1 : form.targetValue,
        weight: form.weight,
        allowOverachieve: form.allowOverachieve,
        dueDate: form.dueDate || null,
      }),
    });

    setSaving(false);
    setShowAdd(false);
    resetForm();
    onRefresh();
  }

  async function handleEditTask(e: React.FormEvent) {
    e.preventDefault();
    if (!editingTask) return;
    setSaving(true);

    await fetch(`/api/plans/${planId}/tasks/${editingTask.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        description: form.description || null,
        targetType: form.targetType,
        targetValue: form.targetType === "CHECKBOX" ? 1 : form.targetValue,
        weight: form.weight,
        allowOverachieve: form.allowOverachieve,
        dueDate: form.dueDate || null,
      }),
    });

    setSaving(false);
    setEditingTask(null);
    resetForm();
    onRefresh();
  }

  async function handleDeleteTask(taskId: string) {
    if (!confirm("Hapus task ini?")) return;
    await fetch(`/api/plans/${planId}/tasks/${taskId}`, { method: "DELETE" });
    onRefresh();
  }

  async function handleProgressUpdate(task: Task, newValue: number) {
    await fetch(`/api/plans/${planId}/tasks/${task.id}/progress`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentValue: newValue }),
    });
    onRefresh();
  }

  function openEdit(task: Task) {
    setForm({
      title: task.title,
      description: task.description || "",
      targetType: task.targetType,
      targetValue: task.targetValue,
      weight: task.weight,
      allowOverachieve: task.allowOverachieve,
      dueDate: task.dueDate ? task.dueDate.split("T")[0] : "",
    });
    setEditingTask(task);
  }

  const taskForm = (
    <form
      onSubmit={editingTask ? handleEditTask : handleAddTask}
      className="space-y-4"
    >
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Judul Task *
        </label>
        <input
          type="text"
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          required
          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Deskripsi
        </label>
        <textarea
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          rows={2}
          className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
        />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipe Target
          </label>
          <select
            value={form.targetType}
            onChange={(e) =>
              setForm({
                ...form,
                targetType: e.target.value as "NUMBER" | "CHECKBOX" | "PERCENT",
              })
            }
            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          >
            <option value="NUMBER">Number</option>
            <option value="CHECKBOX">Checkbox</option>
            <option value="PERCENT">Percent</option>
          </select>
        </div>
        {form.targetType !== "CHECKBOX" && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Target Value
            </label>
            <input
              type="number"
              value={form.targetValue}
              onChange={(e) =>
                setForm({ ...form, targetValue: Number(e.target.value) })
              }
              min={1}
              className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
            />
          </div>
        )}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Bobot
          </label>
          <input
            type="number"
            value={form.weight}
            onChange={(e) =>
              setForm({ ...form, weight: Number(e.target.value) })
            }
            min={0.1}
            step={0.1}
            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Deadline
          </label>
          <input
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
            className="w-full rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
          />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.allowOverachieve}
          onChange={(e) =>
            setForm({ ...form, allowOverachieve: e.target.checked })
          }
          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
        />
        Boleh melebihi target
      </label>
      <div className="flex justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={() => {
            setShowAdd(false);
            setEditingTask(null);
            resetForm();
          }}
          className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-100 rounded-lg transition"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg font-medium hover:bg-primary-700 disabled:opacity-50 transition"
        >
          {saving ? "Menyimpan..." : editingTask ? "Update" : "Tambah"}
        </button>
      </div>
    </form>
  );

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold">Tasks ({tasks.length})</h2>
        <button
          onClick={() => {
            resetForm();
            setShowAdd(true);
          }}
          className="text-sm text-primary-600 hover:text-primary-700 font-medium"
        >
          + Tambah Task
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-white rounded-xl border p-8 text-center text-gray-400">
          Belum ada task. Tambahkan task pertama!
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => {
            const pct = calcTaskPct(task);
            return (
              <div
                key={task.id}
                className="bg-white rounded-xl border p-4"
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      {task.targetType === "CHECKBOX" && (
                        <input
                          type="checkbox"
                          checked={task.currentValue >= 1}
                          onChange={(e) =>
                            handleProgressUpdate(task, e.target.checked ? 1 : 0)
                          }
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500 h-5 w-5"
                        />
                      )}
                      <h3
                        className={`font-medium ${pct >= 100 ? "line-through text-gray-400" : ""}`}
                      >
                        {task.title}
                      </h3>
                    </div>
                    {task.description && (
                      <p className="text-sm text-gray-500 mt-0.5">
                        {task.description}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 ml-3">
                    <span className="text-xs text-gray-400">w:{task.weight}</span>
                    <button
                      onClick={() => openEdit(task)}
                      className="text-xs text-gray-400 hover:text-primary-600"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      className="text-xs text-gray-400 hover:text-red-500"
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                {task.targetType !== "CHECKBOX" && (
                  <div className="mt-2">
                    <ProgressBar value={pct} size="sm" />
                    <div className="flex items-center gap-3 mt-2">
                      <input
                        type="number"
                        value={task.currentValue}
                        onChange={(e) =>
                          handleProgressUpdate(task, Number(e.target.value))
                        }
                        min={0}
                        max={task.allowOverachieve ? undefined : task.targetValue}
                        step={task.targetType === "PERCENT" ? 1 : 1}
                        className="w-24 text-sm rounded-lg border-gray-300 shadow-sm focus:border-primary-500 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-500">
                        / {task.targetValue}
                        {task.targetType === "PERCENT" ? "%" : ""}
                      </span>
                    </div>
                  </div>
                )}

                {task.dueDate && (
                  <p className="text-xs text-gray-400 mt-2">
                    Deadline:{" "}
                    {new Date(task.dueDate).toLocaleDateString("id-ID")}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={showAdd}
        onClose={() => {
          setShowAdd(false);
          resetForm();
        }}
        title="Tambah Task"
      >
        {taskForm}
      </Modal>

      <Modal
        open={!!editingTask}
        onClose={() => {
          setEditingTask(null);
          resetForm();
        }}
        title="Edit Task"
      >
        {taskForm}
      </Modal>
    </div>
  );
}
