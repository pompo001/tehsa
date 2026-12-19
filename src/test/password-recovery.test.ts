import { describe, expect, it } from "vitest";
import { hasRecoveryHash, recoveryEmailSchema, resetPasswordSchema } from "@/lib/password-recovery";

describe("Password recovery", () => {
  it("requires a valid email", () => {
    expect(recoveryEmailSchema.safeParse("not-an-email").success).toBe(false);
    expect(recoveryEmailSchema.parse(" member@example.com ")).toBe("member@example.com");
  });
  it("requires at least eight password characters", () => {
    expect(resetPasswordSchema.safeParse({ password: "short", confirmation: "short" }).success).toBe(false);
    expect(resetPasswordSchema.safeParse({ password: "long-enough", confirmation: "long-enough" }).success).toBe(true);
  });
  it("requires matching confirmation", () => {
    expect(resetPasswordSchema.safeParse({ password: "long-enough", confirmation: "different" }).success).toBe(false);
  });
  it("recognizes recovery tokens but rejects ordinary or invalid links", () => {
    expect(hasRecoveryHash("#type=recovery&access_token=test&refresh_token=test")).toBe(true);
    expect(hasRecoveryHash("#type=signup&access_token=test&refresh_token=test")).toBe(false);
    expect(hasRecoveryHash("#type=recovery")).toBe(false);
    expect(hasRecoveryHash("#type=recovery&access_token=test&refresh_token=test&error=expired")).toBe(false);
    expect(hasRecoveryHash("")).toBe(false);
  });
});