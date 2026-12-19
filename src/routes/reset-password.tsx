import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { resetPasswordSchema } from "@/lib/password-recovery";

// Public: the recovery link establishes its own session, including for pending members.
export const Route = createFileRoute("/reset-password")({
  head: () => ({ meta: [
    { title: "Choose a new password | TEHSA MUHAS" },
    { name: "description", content: "Set a new password using your TEHSA recovery link." },
    { property: "og:title", content: "Choose a new TEHSA password" },
    { property: "og:description", content: "Securely reset your membership account password." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const { loading, isPasswordRecovery, session, signOut } = useAuth();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isPasswordRecovery || !session || busy) return;
    const parsed = resetPasswordSchema.safeParse(Object.fromEntries(new FormData(event.currentTarget)));
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Check your password."); return; }
    setBusy(true); setError("");
    try {
      // Recovery sessions must not send current_password.
      const result = await supabase.auth.updateUser({ password: parsed.data.password });
      if (result.error) throw result.error;
      setDone(true);
    } catch { setError("We couldn’t update your password. The link may have expired; request a new link or try again."); }
    finally { setBusy(false); }
  }
  return <section className="page-shell py-12"><div className="surface-card mx-auto max-w-lg p-6 sm:p-8">
    <p className="text-xs font-bold uppercase tracking-widest text-sky">Account recovery</p>
    <h1 className="mt-3 font-display text-4xl">Choose a new password</h1>
    {done ? <div className="mt-6"><p role="status" className="text-sm leading-7">Your password has been updated. Sign in again using your new password.</p><Button className="mt-5" onClick={async () => { try { await signOut(); } catch { setError("Couldn’t sign out. Please try again."); } }}>Return to sign in</Button></div>
      : loading ? <p role="status" className="mt-6">Checking your reset link…</p>
      : isPasswordRecovery && session ? <form onSubmit={submit} className="mt-6 grid gap-4">
        <p className="text-sm leading-7 text-muted-foreground">Use at least 8 characters. Resetting your password does not change your membership approval status.</p>
        <div className="grid gap-2"><Label htmlFor="new-password">New password</Label><Input id="new-password" name="password" type="password" autoComplete="new-password" minLength={8} maxLength={72} required /></div>
        <div className="grid gap-2"><Label htmlFor="confirm-password">Confirm new password</Label><Input id="confirm-password" name="confirmation" type="password" autoComplete="new-password" required /></div>
        <Button size="lg" type="submit" disabled={busy}>{busy ? "Updating…" : "Update password"}</Button>
      </form> : <div className="mt-6"><p role="status" className="text-sm leading-7 text-muted-foreground">This reset link is missing, invalid or expired. Request a new link and open it from your email.</p><Button asChild className="mt-5"><Link to="/forgot-password">Request a new reset link</Link></Button></div>}
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
  </div></section>;
}