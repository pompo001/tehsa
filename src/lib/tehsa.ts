import { z } from "zod";
import type { Tables } from "@/integrations/supabase/types";

export type Profile = Tables<"profiles">;
export type Post = Tables<"posts">;
export type Banner = Tables<"banners">;
export type InstagramPost = Tables<"instagram_posts">;
export type Comment = Tables<"comments">;
export type Like = Tables<"likes">;
export type AppRole = "member" | "admin" | "super_admin";

export const postTypes = ["news", "event", "opportunity"] as const;
export const yearsOfStudy = ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5", "Graduate"] as const;

export const signUpSchema = z.object({
  fullName: z.string().trim().min(3, "Enter your full name").max(100),
  registrationNumber: z.string().trim().min(3, "Enter your registration number").max(40),
  email: z.string().trim().email("Enter a valid email").max(255),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(25),
  yearOfStudy: z.string().min(1, "Select your year of study"),
  password: z.string().min(8, "Use at least 8 characters").max(72),
});

export const signInSchema = z.object({
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(1, "Enter your password"),
});

const optionalText = z.string().trim().max(500).optional();
const optionalLink = z
  .string()
  .trim()
  .max(1000)
  .refine((value) => !value || /^(https:\/\/|mailto:)/.test(value), "Use an https:// or mailto: link")
  .optional();

export const postSchema = z
  .object({
    type: z.enum(postTypes),
    title: z.string().trim().min(3).max(160),
    body: z.string().trim().min(10).max(5000),
    eventDate: z.string().optional(),
    venue: optionalText,
    posterUrl: z.string().max(2_000_000).optional(),
    deadline: z.string().optional(),
    link: optionalLink,
    published: z.boolean(),
  })
  .superRefine((value, context) => {
    if (value.type === "event") {
      if (!value.eventDate) context.addIssue({ code: "custom", path: ["eventDate"], message: "Add the event date" });
      if (!value.venue?.trim()) context.addIssue({ code: "custom", path: ["venue"], message: "Add the venue" });
    }
    if (value.type === "opportunity") {
      if (!value.deadline) context.addIssue({ code: "custom", path: ["deadline"], message: "Add the deadline" });
      if (!value.link) context.addIssue({ code: "custom", path: ["link"], message: "Add the opportunity link" });
    }
  });

export const bannerSchema = z.object({
  type: z.enum(["general", "membership_fee"]),
  title: z.string().trim().min(3).max(160),
  body: z.string().trim().min(3).max(1000),
  payBillOrPhone: z.string().trim().max(100).optional(),
  amount: z.string().trim().max(100).optional(),
  instructions: z.string().trim().max(1000).optional(),
  active: z.boolean(),
});

export const instagramSchema = z.object({
  url: z
    .string()
    .trim()
    .url("Enter a valid Instagram link")
    .refine((value) => /^https:\/\/(www\.)?instagram\.com\/(p|reel)\/[A-Za-z0-9_-]+/.test(value), "Paste an Instagram post or reel link"),
  caption: z.string().trim().max(300).optional(),
  active: z.boolean(),
});

export const commentSchema = z.string().trim().min(1, "Write a comment").max(1000, "Keep comments under 1,000 characters");

export function instagramEmbedUrl(url: string) {
  const match = url.match(/instagram\.com\/(p|reel)\/([A-Za-z0-9_-]+)/);
  return match ? `https://www.instagram.com/${match[1]}/${match[2]}/embed` : null;
}

export function formatDate(value: string | null, includeTime = false) {
  if (!value) return "";
  return new Intl.DateTimeFormat("en-TZ", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(includeTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  }).format(new Date(value));
}
