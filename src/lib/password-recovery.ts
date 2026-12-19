import { z } from "zod";

export const recoveryEmailSchema = z.string().trim().email("Enter a valid email address");
export const resetPasswordSchema = z.object({
  password: z.string().min(8, "Use at least 8 characters").max(72, "Use no more than 72 characters"),
  confirmation: z.string(),
}).refine(value => value.password === value.confirmation, {
  message: "Passwords must match", path: ["confirmation"],
});

// A normal signed-in session is not enough to unlock the recovery form.
export function hasRecoveryHash(hash: string) {
  const values = new URLSearchParams(hash.replace(/^#/, ""));
  return values.get("type") === "recovery" && !!values.get("access_token") && !!values.get("refresh_token") && !values.has("error");
}