import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
});

export const loginSchema = z.object({
  email: z.string().email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const planSchema = z.object({
  title: z.string().min(1, "Judul wajib diisi").max(200),
  description: z.string().max(2000).optional().nullable(),
  startDate: z.string().optional(),
  endDate: z.string().optional().nullable(),
  status: z.enum(["ACTIVE", "ARCHIVED", "COMPLETED"]).optional(),
});

export const taskSchema = z.object({
  title: z.string().min(1, "Judul task wajib diisi").max(200),
  description: z.string().max(2000).optional().nullable(),
  targetType: z.enum(["NUMBER", "CHECKBOX", "PERCENT"]),
  targetValue: z.number().positive("Target harus lebih dari 0"),
  weight: z.number().positive("Bobot harus lebih dari 0").default(1),
  allowOverachieve: z.boolean().default(false),
  dueDate: z.string().optional().nullable(),
});

export const taskProgressSchema = z.object({
  currentValue: z.number().min(0, "Progress tidak boleh negatif"),
});

export const rewardRuleSchema = z.object({
  thresholdPercent: z
    .number()
    .min(0, "Threshold minimal 0%")
    .max(100, "Threshold maksimal 100%"),
  rewardText: z.string().min(1, "Deskripsi reward wajib diisi").max(500),
  scheduleType: z.enum([
    "ON_THRESHOLD",
    "DAILY",
    "EVERY_N_DAYS",
    "WEEKLY",
    "MONTHLY",
    "YEARLY",
    "MULTI_YEAR",
  ]),
  intervalDays: z.number().positive().optional().nullable(),
  dayOfWeek: z.number().min(0).max(6).optional().nullable(),
  dayOfMonth: z.number().min(1).max(31).optional().nullable(),
  monthOfYear: z.number().min(1).max(12).optional().nullable(),
  intervalYears: z.number().positive().optional().nullable(),
  startAt: z.string().optional().nullable(),
  endAt: z.string().optional().nullable(),
});

export const reminderSettingsSchema = z.object({
  timezone: z.string().min(1),
  reminderTime: z.string().regex(/^\d{2}:\d{2}$/, "Format harus HH:MM"),
  reminderOn: z.boolean(),
});
