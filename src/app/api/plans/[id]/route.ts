import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { planSchema } from "@/lib/validations";
import { getSessionUser, unauthorized, notFound } from "@/lib/session";
import { calcPlanProgress } from "@/lib/progress";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id } = await ctx.params;

  const plan = await prisma.plan.findFirst({
    where: { id, userId: user.id },
    include: {
      tasks: { orderBy: { createdAt: "asc" } },
      rewards: {
        include: { triggers: { orderBy: { triggeredAt: "desc" }, take: 5 } },
        orderBy: { thresholdPercent: "asc" },
      },
    },
  });

  if (!plan) return notFound("Plan tidak ditemukan");

  return NextResponse.json({
    ...plan,
    progress: calcPlanProgress(plan.tasks),
  });
}

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id } = await ctx.params;

  const existing = await prisma.plan.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return notFound("Plan tidak ditemukan");

  try {
    const body = await req.json();
    const parsed = planSchema.partial().safeParse(body);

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
    if (parsed.data.status !== undefined) data.status = parsed.data.status;
    if (parsed.data.endDate !== undefined)
      data.endDate = parsed.data.endDate ? new Date(parsed.data.endDate) : null;

    const plan = await prisma.plan.update({ where: { id }, data });

    return NextResponse.json(plan);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id } = await ctx.params;

  const existing = await prisma.plan.findFirst({
    where: { id, userId: user.id },
  });
  if (!existing) return notFound("Plan tidak ditemukan");

  await prisma.plan.delete({ where: { id } });

  return NextResponse.json({ message: "Plan dihapus" });
}
