import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { reminderSettingsSchema } from "@/lib/validations";
import { getSessionUser, unauthorized } from "@/lib/session";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  const dbUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: { timezone: true, reminderTime: true, reminderOn: true },
  });

  return NextResponse.json(dbUser);
}

export async function PATCH(req: NextRequest) {
  const user = await getSessionUser();
  if (!user) return unauthorized();

  try {
    const body = await req.json();
    const parsed = reminderSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0].message },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        timezone: parsed.data.timezone,
        reminderTime: parsed.data.reminderTime,
        reminderOn: parsed.data.reminderOn,
      },
      select: { timezone: true, reminderTime: true, reminderOn: true },
    });

    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
