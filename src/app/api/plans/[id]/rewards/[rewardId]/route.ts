import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rewardRuleSchema } from "@/lib/validations";
import { getSessionUser, unauthorized, notFound } from "@/lib/session";

type Ctx = { params: Promise<{ id: string; rewardId: string }> };

export async function PATCH(req: NextRequest, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id, rewardId } = await ctx.params;

  const plan = await prisma.plan.findFirst({
    where: { id, userId: user.id },
  });
  if (!plan) return notFound("Plan tidak ditemukan");

  const reward = await prisma.rewardRule.findFirst({
    where: { id: rewardId, planId: id },
  });
  if (!reward) return notFound("Reward tidak ditemukan");

  try {
    const body = await req.json();
    const parsed = rewardRuleSchema.partial().safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const updated = await prisma.rewardRule.update({
      where: { id: rewardId },
      data: {
        ...parsed.data,
        startAt: parsed.data.startAt
          ? new Date(parsed.data.startAt)
          : undefined,
        endAt: parsed.data.endAt ? new Date(parsed.data.endAt) : undefined,
      },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, ctx: Ctx) {
  const user = await getSessionUser();
  if (!user) return unauthorized();
  const { id, rewardId } = await ctx.params;

  const plan = await prisma.plan.findFirst({
    where: { id, userId: user.id },
  });
  if (!plan) return notFound("Plan tidak ditemukan");

  const reward = await prisma.rewardRule.findFirst({
    where: { id: rewardId, planId: id },
  });
  if (!reward) return notFound("Reward tidak ditemukan");

  await prisma.rewardRule.delete({ where: { id: rewardId } });

  return NextResponse.json({ message: "Reward dihapus" });
}
