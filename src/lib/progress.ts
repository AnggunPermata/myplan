import type { Task } from "@prisma/client";

export function calcTaskProgress(task: Task): number {
  switch (task.targetType) {
    case "CHECKBOX":
      return task.currentValue >= 1 ? 100 : 0;
    case "NUMBER":
      if (task.targetValue <= 0) return 0;
      return Math.min(task.currentValue / task.targetValue, 1) * 100;
    case "PERCENT":
      return Math.min(Math.max(task.currentValue, 0), 100);
    default:
      return 0;
  }
}

export function calcPlanProgress(tasks: Task[]): number {
  if (tasks.length === 0) return 0;

  let weightedSum = 0;
  let totalWeight = 0;

  for (const task of tasks) {
    const progress = calcTaskProgress(task);
    weightedSum += progress * task.weight;
    totalWeight += task.weight;
  }

  if (totalWeight === 0) return 0;
  return weightedSum / totalWeight;
}
