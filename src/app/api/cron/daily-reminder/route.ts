import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { calcPlanProgress, calcTaskProgress } from "@/lib/progress";
import { addDays, isBefore } from "date-fns";

export async function GET(req: NextRequest) {
  // Verify cron secret
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Find users with reminder enabled
    const users = await prisma.user.findMany({
      where: { reminderOn: true },
      include: {
        plans: {
          where: { status: "ACTIVE" },
          include: { tasks: true },
        },
      },
    });

    let notificationsCreated = 0;
    let emailsSent = 0;

    for (const user of users) {
      if (user.plans.length === 0) continue;

      const lines: string[] = [];

      for (const plan of user.plans) {
        const progress = calcPlanProgress(plan.tasks);
        lines.push(`• ${plan.title}: ${progress.toFixed(1)}%`);

        // Check tasks approaching deadline (within 3 days)
        const now = new Date();
        const soon = addDays(now, 3);

        for (const task of plan.tasks) {
          const taskProgress = calcTaskProgress(task);
          if (taskProgress >= 100) continue;

          if (task.dueDate && isBefore(task.dueDate, soon)) {
            const daysLeft = Math.ceil(
              (task.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
            );
            if (daysLeft <= 0) {
              lines.push(`  ⚠ "${task.title}" sudah lewat deadline!`);
            } else {
              lines.push(
                `  ⏰ "${task.title}" deadline ${daysLeft} hari lagi`
              );
            }
          }
        }
      }

      if (lines.length === 0) continue;

      const body = `Ringkasan harian:\n${lines.join("\n")}`;

      // Create in-app notification
      await prisma.notification.create({
        data: {
          userId: user.id,
          title: "Daily Reminder",
          body,
        },
      });
      notificationsCreated++;

      // Send email if Resend is configured
      if (process.env.RESEND_API_KEY && user.email) {
        try {
          const { Resend } = await import("resend");
          const resend = new Resend(process.env.RESEND_API_KEY);

          await resend.emails.send({
            from: process.env.EMAIL_FROM || "MyPlan <noreply@resend.dev>",
            to: user.email,
            subject: "MyPlan - Daily Reminder",
            text: body,
          });
          emailsSent++;
        } catch (emailErr) {
          console.error(`Failed to send email to ${user.email}:`, emailErr);
        }
      }
    }

    return NextResponse.json({
      message: "Daily reminder completed",
      notificationsCreated,
      emailsSent,
      usersProcessed: users.length,
    });
  } catch (err) {
    console.error("Daily reminder error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
