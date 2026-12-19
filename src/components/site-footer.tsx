import { Link } from "@tanstack/react-router";
import { Instagram, Mail } from "lucide-react";
import { Brand } from "@/components/brand";

export function SiteFooter() {
  return (
    <footer className="mt-20 bg-primary text-primary-foreground">
      <div className="page-shell grid gap-10 py-12 md:grid-cols-[1.3fr_1fr_1fr]">
        <div>
          <Brand inverse />
          <p className="mt-5 max-w-sm text-sm leading-7 text-primary-foreground/75">
            Tanzania Environmental Health Students Association at Muhimbili University of Health and Allied Sciences.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-highlight">Explore</h2>
          <div className="mt-4 grid gap-3 text-sm text-primary-foreground/80">
            <Link to="/events" className="hover:text-primary-foreground">Events</Link>
            <Link to="/opportunities" className="hover:text-primary-foreground">Opportunities</Link>
            <Link to="/leadership" className="hover:text-primary-foreground">Leadership</Link>
            <Link to="/about" className="hover:text-primary-foreground">About TEHSA</Link>
            <Link to="/privacy-policy" className="hover:text-primary-foreground">Privacy policy</Link>
            <Link to="/auth" className="hover:text-primary-foreground">Join the association</Link>
          </div>
        </div>
        <div>
          <h2 className="text-sm font-bold uppercase tracking-[0.15em] text-highlight">Connect</h2>
          <div className="mt-4 grid gap-3 text-sm text-primary-foreground/80">
            <a href="mailto:tehsamuhas1@gmail.com" className="flex items-center gap-2 hover:text-primary-foreground"><Mail className="h-4 w-4" /> Email TEHSA</a>
            <a href="https://www.instagram.com/_tehsamuhas/" target="_blank" rel="noreferrer" className="flex items-center gap-2 hover:text-primary-foreground"><Instagram className="h-4 w-4" /> @_tehsamuhas</a>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/15 py-5 text-center text-xs text-primary-foreground/60">
        © {new Date().getFullYear()} TEHSA · MUHAS
      </div>
    </footer>
  );
}
