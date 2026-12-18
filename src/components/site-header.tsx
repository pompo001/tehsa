import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { LayoutDashboard, Menu, UserRound } from "lucide-react";
import { Brand } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/components/auth-provider";

const navigation = [
  { to: "/", label: "Home" },
  { to: "/events", label: "Events" },
  { to: "/opportunities", label: "Opportunities" },
  { to: "/leadership", label: "Leadership" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const { session, isAdmin } = useAuth();

  return (
    <>
      <div className="bg-highlight px-4 py-2 text-center text-xs font-bold tracking-wide text-highlight-foreground">
        Students for a healthier Tanzania
      </div>
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
        <div className="page-shell flex h-[4.75rem] items-center justify-between gap-4">
          <Brand />
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
            {navigation.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                activeProps={{ className: "text-primary after:scale-x-100" }}
                className="relative py-2 text-sm font-semibold text-muted-foreground transition-colors after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-primary after:transition-transform hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            {session ? (
              <Button asChild className="hidden sm:inline-flex">
                <Link to={isAdmin ? "/admin" : "/portal"}>
                  {isAdmin ? <LayoutDashboard /> : <UserRound />}
                  {isAdmin ? "Dashboard" : "My TEHSA"}
                </Link>
              </Button>
            ) : (
              <Button asChild className="hidden sm:inline-flex">
                <Link to="/auth">Member sign in</Link>
              </Button>
            )}
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="lg:hidden" aria-label="Open navigation"><Menu /></Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[88%] max-w-sm">
                <SheetHeader className="mt-6 text-left">
                  <SheetTitle><Brand /></SheetTitle>
                  <SheetDescription>Environmental health students, connected.</SheetDescription>
                </SheetHeader>
                <nav className="mt-6 grid gap-1" aria-label="Mobile navigation">
                  {navigation.map((item) => (
                    <Link key={item.to} to={item.to} onClick={() => setOpen(false)} className="rounded-lg px-4 py-3 text-base font-semibold hover:bg-secondary">
                      {item.label}
                    </Link>
                  ))}
                </nav>
                <Button asChild className="mt-6 w-full" size="lg">
                  <Link to={session ? (isAdmin ? "/admin" : "/portal") : "/auth"} onClick={() => setOpen(false)}>
                    {session ? (isAdmin ? "Open dashboard" : "Open my TEHSA") : "Member sign in"}
                  </Link>
                </Button>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>
    </>
  );
}
