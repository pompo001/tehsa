import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { recoveryEmailSchema } from "@/lib/password-recovery";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [
    { title: "Forgot password | TEHSA MUHAS" },
    { name: "description", content: "Request a secure link to reset your TEHSA account password." },
    { property: "og:title", content: "Reset your TEHSA password" },
    { property: "og:description", content: "Recover access to your TEHSA membership account." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = recoveryEmailSchema.safeParse(new FormData(event.currentTarget).get("email"));
    if (!email.success) { setError(email.error.issues[0]?.message ?? "Check your email address."); return; }
    setBusy(true); setError("");
    try {
      const result = await supabase.auth.resetPasswordForEmail(email.data, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (result.error) throw result.error;
      setSent(true);
    } catch { setError("We couldn’t send the reset link. Please try again later."); }
    finally { setBusy(false); }
  }
  return <section className="page-shell py-12"><div className="surface-card mx-auto max-w-lg p-6 sm:p-8">
    <p className="text-xs font-bold uppercase tracking-widest text-sky">Account recovery</p>
    <h1 className="mt-3 font-display text-4xl">Forgot password?</h1>
    {sent ? <div className="mt-6" role="status"><h2 className="font-display text-2xl">Check your email</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">If an account exists for that email, you’ll receive a password reset link. Check your spam folder too. Open the link to choose a new password.</p><Button variant="outline" className="mt-5" onClick={() => setSent(false)}>Try another email</Button></div> : <>
      <p className="mt-3 text-sm leading-7 text-muted-foreground">Enter the email address you used to join TEHSA. We’ll send you a link to reset your password.</p>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        <div className="grid gap-2"><Label htmlFor="recovery-email">Email</Label><Input id="recovery-email" name="email" type="email" autoComplete="email" required /></div>
        <Button size="lg" disabled={busy} type="submit">{busy ? "Sending…" : "Send reset link"}</Button>
      </form>
    </>}
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    <Link to="/auth" className="mt-6 block text-sm font-semibold text-sky underline underline-offset-4">Back to sign in</Link>
  </div></section>;
}