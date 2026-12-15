import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/tehsa-logo.png.asset.json";
import { cn } from "@/lib/utils";

export function Brand({ inverse = false, className }: { inverse?: boolean; className?: string }) {
  return (
    <Link to="/" className={cn("flex items-center gap-3", className)} aria-label="TEHSA home">
      <img src={logoAsset.url} alt="TEHSA logo" className="h-11 w-11 rounded-full bg-card object-contain" />
      <span className="leading-none">
        <span className={cn("block font-display text-2xl tracking-tight", inverse ? "text-primary-foreground" : "text-primary")}>TEHSA</span>
        <span className={cn("mt-1 block text-[9px] font-bold tracking-[0.17em]", inverse ? "text-primary-foreground/70" : "text-muted-foreground")}>MUHAS CHAPTER</span>
      </span>
    </Link>
  );
}
