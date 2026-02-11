import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { rewardRuleSchema } from "@/lib/validations";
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

  const rewards = await prisma.rewardRule.findMany({
    where: { planId: id },
    include: { triggers: { orderBy: { triggeredAt: "desc" }, take: 5 } },
    orderBy: { thresholdPercent: "asc" },
  });

  return NextResponse.json(rewards);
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
    const parsed = rewardRuleSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const reward = await prisma.rewardRule.create({
      data: {
        planId: id,
        thresholdPercent: parsed.data.thresholdPercent,
        rewardText: parsed.data.rewardText,
        scheduleType: parsed.data.scheduleType,
        intervalDays: parsed.data.intervalDays ?? null,
        dayOfWeek: parsed.data.dayOfWeek ?? null,
        dayOfMonth: parsed.data.dayOfMonth ?? null,
        monthOfYear: parsed.data.monthOfYear ?? null,
        intervalYears: parsed.data.intervalYears ?? null,
        startAt: parsed.data.startAt ? new Date(parsed.data.startAt) : null,
        endAt: parsed.data.endAt ? new Date(parsed.data.endAt) : null,
      },
    });

    return NextResponse.json(reward, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
