import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { taskSchema } from "@/lib/validations";
import { getSessionUser, unauthorized, notFound } from "@/lib/session";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id } = await ctx.params;

  const plan = await prisma.plan.findFirst({
    where: { id, userId: user.id },
  });
  if (!plan) return notFound("Plan tidak ditemukan");

  const tasks = await prisma.task.findMany({
    where: { planId: id },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id } = await ctx.params;

  const plan = await prisma.plan.findFirst({
    where: { id, userId: user.id },
  });
  if (!plan) return notFound("Plan tidak ditemukan");

  try {
    const body = await req.json();
    const parsed = taskSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const task = await prisma.task.create({
      data: {
        planId: id,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        targetType: parsed.data.targetType,
        targetValue:
          parsed.data.targetType === "CHECKBOX" ? 1 : parsed.data.targetValue,
        weight: parsed.data.weight,
        allowOverachieve: parsed.data.allowOverachieve,
        dueDate: parsed.data.dueDate ? new Date(parsed.data.dueDate) : null,
      },
    });

    return NextResponse.json(task, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
