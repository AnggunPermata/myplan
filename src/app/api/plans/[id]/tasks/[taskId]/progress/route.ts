import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { taskProgressSchema } from "@/lib/validations";
import { getSessionUser, unauthorized, notFound, badRequest } from "@/lib/session";
import { calcPlanProgress } from "@/lib/progress";

type Ctx = { params: Promise<{ id: string; taskId: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id, taskId } = await ctx.params;

  const plan = await prisma.plan.findFirst({
    where: { id, userId: user.id },
  });
  if (!plan) return notFound("Plan tidak ditemukan");

  const task = await prisma.task.findFirst({
    where: { id: taskId, planId: id },
  });
  if (!task) return notFound("Task tidak ditemukan");

  try {
    const body = await req.json();
    const parsed = taskProgressSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    let { currentValue } = parsed.data;

    // Validate: don't exceed target unless allowOverachieve
    if (!task.allowOverachieve) {
      if (task.targetType === "CHECKBOX") {
        currentValue = currentValue >= 1 ? 1 : 0;
      } else if (task.targetType === "NUMBER") {
        if (currentValue > task.targetValue) {
          return badRequest(
            `Progress tidak boleh melebihi target (${task.targetValue})`
          );
        }
      } else if (task.targetType === "PERCENT") {
        if (currentValue > 100) {
          return badRequest("Progress persen maksimal 100%");
        }
      }
    }

    const updated = await prisma.task.update({
      where: { id: taskId },
      data: { currentValue },
    });

    // Check reward thresholds
    const allTasks = await prisma.task.findMany({ where: { planId: id } });
    const taskIndex = allTasks.findIndex((t) => t.id === taskId);
    if (taskIndex !== -1) {
      allTasks[taskIndex] = updated;
    }
    const planProgress = calcPlanProgress(allTasks);

    // Check ON_THRESHOLD rewards
    const rewards = await prisma.rewardRule.findMany({
      where: {
        planId: id,
        scheduleType: "ON_THRESHOLD",
        thresholdPercent: { lte: planProgress },
      },
      include: { triggers: true },
    });

    for (const reward of rewards) {
      if (reward.triggers.length === 0) {
        await prisma.rewardTrigger.create({
          data: { rewardRuleId: reward.id },
        });

        await prisma.notification.create({
          data: {
            userId: user.id,
            title: "Reward Earned!",
            body: `Plan "${plan.title}" mencapai ${reward.thresholdPercent}%! Reward: ${reward.rewardText}`,
          },
        });
      }
    }

    return NextResponse.json({ task: updated, planProgress });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
