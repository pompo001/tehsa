import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signInSchema, signUpSchema, yearsOfStudy } from "@/lib/tehsa";

export const Route = createFileRoute("/auth")({
  head: () => ({ meta: [
    { title: "Member sign in | TEHSA MUHAS" },
    { name: "description", content: "Sign in or apply for TEHSA membership at MUHAS." },
    { property: "og:title", content: "TEHSA member sign in" },
    { property: "og:description", content: "Join the TEHSA student community." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: AuthPage,
});

function AuthPage() {
  const [register, setRegister] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const { session, loading, isAdmin } = useAuth();
  const navigate = Route.useNavigate();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values = Object.fromEntries(form);
    const parsed = register ? signUpSchema.safeParse(values) : signInSchema.safeParse(values);
    if (!parsed.success) { setMessage(parsed.error.issues[0]?.message ?? "Please check your details."); return; }
    setBusy(true);
    setMessage("");
    try {
      if (register) {
        const details = signUpSchema.parse(values);
        const { data, error } = await supabase.auth.signUp({
          email: details.email, password: details.password,
          options: { emailRedirectTo: `${window.location.origin}/auth`, data: {
            full_name: details.fullName, registration_number: details.registrationNumber,
            phone: details.phone, year_of_study: details.yearOfStudy,
          } },
        });
        if (error) throw error;
        if (data.session) await navigate({ to: "/portal" });
        else setMessage("Check your email to confirm your account. Your membership will then await admin approval.");
      } else {
        const { error } = await supabase.auth.signInWithPassword(parsed.data);
        if (error) throw error;
        await navigate({ to: "/portal" });
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not sign in. Please try again.");
    } finally { setBusy(false); }
  }

  return <section className="page-shell py-12"><div className="surface-card mx-auto max-w-lg p-6 sm:p-8">
    <p className="text-xs font-bold uppercase tracking-widest text-primary">TEHSA membership</p>
    <h1 className="mt-3 font-display text-4xl">{register ? "Join TEHSA" : "Member sign in"}</h1>
    <p className="mt-3 text-sm leading-6 text-muted-foreground">New memberships are pending until an admin approves them.</p>
    {loading ? <p className="mt-6" role="status">Checking your account…</p> : session ? <div className="mt-6"><Button asChild><Link to={isAdmin ? "/admin" : "/portal"}>Open my TEHSA</Link></Button></div> : <>
      <form onSubmit={submit} className="mt-6 grid gap-4">
        {register && <>
          <div className="grid gap-2"><Label htmlFor="fullName">Full name</Label><Input id="fullName" name="fullName" autoComplete="name" required /></div>
          <div className="grid gap-2"><Label htmlFor="registrationNumber">Registration number</Label><Input id="registrationNumber" name="registrationNumber" required /></div>
          <div className="grid gap-2"><Label htmlFor="phone">Phone</Label><Input id="phone" name="phone" type="tel" autoComplete="tel" required /></div>
          <div className="grid gap-2"><Label htmlFor="yearOfStudy">Year of study</Label><select id="yearOfStudy" name="yearOfStudy" className="h-10 rounded-md border bg-background px-3" required><option value="">Select your year</option>{yearsOfStudy.map(year => <option key={year}>{year}</option>)}</select></div>
        </>}
        <div className="grid gap-2"><Label htmlFor="email">Email</Label><Input id="email" name="email" type="email" autoComplete="email" required /></div>
        <div className="grid gap-2"><Label htmlFor="password">Password</Label><Input id="password" name="password" type="password" autoComplete={register ? "new-password" : "current-password"} minLength={register ? 8 : 1} required /></div>
        <Button type="submit" size="lg" disabled={busy}>{busy ? "Please wait…" : register ? "Create account" : "Sign in"}</Button>
      </form>
      {!register && <Link to="/forgot-password" className="mt-4 block text-center text-sm font-semibold text-sky underline underline-offset-4">Forgot password?</Link>}
      {register && <p className="mt-4 text-sm leading-6 text-muted-foreground">Learn how we use your membership details in our <Link to="/privacy-policy" className="text-sky underline underline-offset-4">Privacy policy</Link>.</p>}
      <Button variant="ghost" className="mt-4 w-full" onClick={() => { setRegister(!register); setMessage(""); }}>{register ? "Already a member? Sign in" : "New to TEHSA? Create account"}</Button>
    </>}
    {message && <p className="mt-4 text-sm leading-6" role="status">{message}</p>}
  </div></section>;
}