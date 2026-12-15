import { CalendarDays, Clock3, ExternalLink, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Banner, Post } from "@/lib/tehsa";

export type PublicPost = Omit<Post, "author_id" | "updated_at">;
import { formatDate } from "@/lib/tehsa";

export const postTypeLabels = { news: "News", event: "Event", opportunity: "Opportunity" } as const;

export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: string; description: string }) {
  return (
    <section className="border-b bg-secondary/45">
      <div className="page-shell py-12 md:py-16">
        <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl leading-tight md:text-6xl">{title}</h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">{description}</p>
      </div>
    </section>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="surface-card border-dashed p-10 text-center">
      <h2 className="font-display text-2xl">{title}</h2>
      <p className="mt-2 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}

export function NoticeBanner({ banner }: { banner: Banner }) {
  return (
    <aside className="overflow-hidden rounded-2xl border border-highlight/50 bg-highlight/25 p-5 md:p-6">
      <div className="flex items-start gap-4">
        <span className="mt-1 h-3 w-3 shrink-0 rounded-full bg-primary" />
        <div>
          <h2 className="font-display text-2xl">{banner.title}</h2>
          <p className="mt-1 text-sm leading-6 text-foreground/80">{banner.body}</p>
          {banner.type === "membership_fee" && (
            <dl className="mt-4 grid gap-3 rounded-xl bg-card/70 p-4 text-sm sm:grid-cols-2">
              {banner.amount && <div><dt className="font-bold">Amount</dt><dd className="mt-1">{banner.amount}</dd></div>}
              {banner.pay_bill_or_phone && <div><dt className="font-bold">Pay bill / phone</dt><dd className="mt-1 break-words">{banner.pay_bill_or_phone}</dd></div>}
              {banner.instructions && <div className="sm:col-span-2"><dt className="font-bold">Instructions</dt><dd className="mt-1 leading-6">{banner.instructions}</dd></div>}
            </dl>
          )}
        </div>
      </div>
    </aside>
  );
}

export function PublicPostCard({ post, featured = false }: { post: PublicPost; featured?: boolean }) {
  return (
    <article className={`surface-card overflow-hidden ${featured ? "md:grid md:grid-cols-[1.1fr_1fr]" : "flex h-full flex-col"}`}>
      {post.poster_url && (
        <img src={post.poster_url} alt={`${post.title} poster`} className={`w-full object-cover ${featured ? "h-64 md:h-full" : "aspect-[16/10]"}`} />
      )}
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <Badge variant="secondary" className="rounded-full px-3 py-1">{postTypeLabels[post.type]}</Badge>
          <time className="text-xs text-muted-foreground">{formatDate(post.created_at)}</time>
        </div>
        <h2 className={`mt-4 font-display leading-tight ${featured ? "text-3xl" : "text-2xl"}`}>{post.title}</h2>
        <p className="mt-3 flex-1 whitespace-pre-wrap text-sm leading-7 text-muted-foreground">{post.body}</p>
        {post.type === "event" && (
          <div className="mt-5 grid gap-2 border-t pt-4 text-sm">
            <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-primary" />{formatDate(post.event_date, true)}</span>
            <span className="flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" />{post.venue}</span>
          </div>
        )}
        {post.type === "opportunity" && (
          <div className="mt-5 border-t pt-4">
            <p className="flex items-center gap-2 text-sm font-semibold"><Clock3 className="h-4 w-4 text-primary" />Deadline: {formatDate(post.deadline, true)}</p>
            {post.link && <Button asChild variant="outline" className="mt-4 w-full"><a href={post.link} target={post.link.startsWith("http") ? "_blank" : undefined} rel="noreferrer">View opportunity <ExternalLink /></a></Button>}
          </div>
        )}
      </div>
    </article>
  );
}
