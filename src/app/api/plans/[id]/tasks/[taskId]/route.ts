import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { taskSchema } from "@/lib/validations";
import { getSessionUser, unauthorized, notFound } from "@/lib/session";

type Ctx = { params: Promise<{ id: string; taskId: string }> };

async function verifyOwnership(planId: string, taskId: string, userId: string) {
  const plan = await prisma.plan.findFirst({
    where: { id: planId, userId },
  });
  if (!plan) return null;

  const task = await prisma.task.findFirst({
    where: { id: taskId, planId },
  });
  return task;
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id, taskId } = await ctx.params;

  const task = await verifyOwnership(id, taskId, user.id);
  if (!task) return notFound("Task tidak ditemukan");

  try {
    const body = await req.json();
    const parsed = taskSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};
    if (parsed.data.title !== undefined) data.title = parsed.data.title;
    if (parsed.data.description !== undefined)
      data.description = parsed.data.description;
    if (parsed.data.targetType !== undefined)
      data.targetType = parsed.data.targetType;
    if (parsed.data.targetValue !== undefined)
      data.targetValue = parsed.data.targetValue;
    if (parsed.data.weight !== undefined) data.weight = parsed.data.weight;
    if (parsed.data.allowOverachieve !== undefined)
      data.allowOverachieve = parsed.data.allowOverachieve;
    if (parsed.data.dueDate !== undefined)
      data.dueDate = parsed.data.dueDate
        ? new Date(parsed.data.dueDate)
        : null;

    const updated = await prisma.task.update({
      where: { id: taskId },
      data,
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id, taskId } = await ctx.params;

  const task = await verifyOwnership(id, taskId, user.id);
  if (!task) return notFound("Task tidak ditemukan");

  await prisma.task.delete({ where: { id: taskId } });

  return NextResponse.json({ message: "Task dihapus" });
}
