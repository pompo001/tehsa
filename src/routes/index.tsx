import { createFileRoute, Link } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, CalendarDays, HeartHandshake, Instagram, Users } from "lucide-react";
import logoAsset from "@/assets/tehsa-logo.png.asset.json";
import { getPublicHomeData } from "@/lib/public-data.functions";
import { NoticeBanner, PublicPostCard } from "@/components/content";
import { Button } from "@/components/ui/button";
import { instagramEmbedUrl } from "@/lib/tehsa";

const homeQuery = queryOptions({ queryKey: ["public-home"], queryFn: () => getPublicHomeData() });

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(homeQuery),
  head: () => ({ meta: [
    { title: "TEHSA MUHAS | Environmental Health Students" },
    { name: "description", content: "News, events, opportunities and membership for environmental health students at MUHAS." },
    { property: "og:title", content: "TEHSA MUHAS | Healthy environments, empowered students" },
    { property: "og:description", content: "Connect with Tanzania Environmental Health Students Association at MUHAS." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: HomePage,
});

function HomePage() {
  const { data } = useSuspenseQuery(homeQuery);
  const news = data.posts.filter((post) => post.type === "news");
  const events = data.posts.filter((post) => post.type === "event");
  const opportunities = data.posts.filter((post) => post.type === "opportunity");

  return (
    <>
      <section className="overflow-hidden bg-primary text-primary-foreground">
        <div className="page-shell grid items-center gap-10 py-14 md:grid-cols-[1.25fr_0.75fr] md:py-20">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-highlight">Tanzania Environmental Health Students Association · MUHAS</p>
            <h1 className="mt-5 font-display text-5xl leading-[1.03] md:text-7xl">Healthy environments.<br /><span className="text-highlight">Empowered students.</span></h1>
            <p className="mt-6 max-w-xl text-base leading-8 text-primary-foreground/75">A student community learning, leading and taking action for public and environmental health across Tanzania.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="bg-highlight text-highlight-foreground hover:bg-highlight/90"><Link to="/auth">Become a member <ArrowRight /></Link></Button>
              <Button asChild size="lg" variant="outline" className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/events">Explore events</Link></Button>
            </div>
          </div>
          <div className="relative mx-auto flex w-full max-w-sm items-center justify-center rounded-[3rem] bg-secondary p-8 shadow-2xl">
            <img src={logoAsset.url} alt="Tanzania Environmental Health Students Association logo" className="w-full rounded-full bg-card" />
            <div className="absolute -bottom-5 -right-2 rounded-2xl bg-sky px-5 py-4 text-sky-foreground shadow-xl">
              <Users className="h-5 w-5" /><strong className="mt-1 block text-2xl">{data.memberCount}</strong><span className="text-xs">approved members</span>
            </div>
          </div>
        </div>
      </section>

      {data.banners.length > 0 && <div className="page-shell mt-8 grid gap-4">{data.banners.map((banner) => <NoticeBanner key={banner.id} banner={banner} />)}</div>}

      <section className="page-shell py-16">
        <div className="flex items-end justify-between gap-4">
          <div><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-primary">The noticeboard</p><h2 className="mt-2 font-display text-4xl">Latest from TEHSA</h2></div>
          <HeartHandshake className="hidden h-10 w-10 text-primary sm:block" />
        </div>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.posts.slice(0, 6).map((post) => <PublicPostCard key={post.id} post={post} />)}
        </div>
      </section>

      <section className="bg-secondary/55">
        <div className="page-shell grid gap-6 py-14 md:grid-cols-2">
          <Link to="/events" className="surface-card group p-7 transition-transform hover:-translate-y-1"><CalendarDays className="h-8 w-8 text-primary" /><h2 className="mt-5 font-display text-3xl">Meet, learn, take part.</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{events.length} upcoming or recent {events.length === 1 ? "event" : "events"} on the noticeboard.</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary">Browse events <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span></Link>
          <Link to="/opportunities" className="surface-card group p-7 transition-transform hover:-translate-y-1"><ArrowRight className="h-8 w-8 text-primary" /><h2 className="mt-5 font-display text-3xl">Your next opportunity.</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{opportunities.length} {opportunities.length === 1 ? "opportunity" : "opportunities"} for students to explore.</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary">Find opportunities <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span></Link>
        </div>
      </section>

      <section className="page-shell py-16">
        <div className="flex items-center gap-3"><Instagram className="h-6 w-6 text-primary" /><h2 className="font-display text-3xl">TEHSA on Instagram</h2></div>
        {data.instagramPosts.length ? <div className="mt-7 grid gap-6 md:grid-cols-2 lg:grid-cols-3">{data.instagramPosts.map((item) => {
          const embed = instagramEmbedUrl(item.url);
          return embed ? <iframe key={item.id} src={embed} title={item.caption || "TEHSA Instagram post"} className="h-[540px] w-full rounded-2xl border bg-card" loading="lazy" /> : null;
        })}</div> : <div className="mt-6 rounded-2xl bg-accent/45 p-7"><p className="text-sm leading-7">Follow <strong>@_tehsamuhas</strong> for everyday updates from the association.</p><Button asChild variant="outline" className="mt-4"><a href="https://www.instagram.com/_tehsamuhas/" target="_blank" rel="noreferrer">Open Instagram <ArrowRight /></a></Button></div>}
      </section>
    </>
  );
}
