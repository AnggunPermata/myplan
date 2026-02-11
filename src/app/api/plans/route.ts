import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { planSchema } from "@/lib/validations";
import { getSessionUser, unauthorized } from "@/lib/session";
import { calcPlanProgress } from "@/lib/progress";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const plans = await prisma.plan.findMany({
    where: { userId: user.id },
    include: { tasks: true, _count: { select: { rewards: true } } },
    orderBy: { updatedAt: "desc" },
  });

  const plansWithProgress = plans.map((plan) => ({
    ...plan,
    progress: calcPlanProgress(plan.tasks),
    taskCount: plan.tasks.length,
  }));

  return NextResponse.json(plansWithProgress);
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  try {
    const body = await req.json();
    const parsed = planSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const plan = await prisma.plan.create({
      data: {
        userId: user.id,
        title: parsed.data.title,
        description: parsed.data.description ?? null,
        startDate: parsed.data.startDate
          ? new Date(parsed.data.startDate)
          : new Date(),
        endDate: parsed.data.endDate ? new Date(parsed.data.endDate) : null,
      },
    });

    return NextResponse.json(plan, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
