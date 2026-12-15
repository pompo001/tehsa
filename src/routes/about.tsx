import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, HandHeart, Leaf, Users } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [
    { title: "About TEHSA | MUHAS" }, { name: "description", content: "Learn about the Tanzania Environmental Health Students Association at MUHAS." },
    { property: "og:title", content: "About TEHSA MUHAS" }, { property: "og:description", content: "A student association for learning, leadership and environmental health action." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: AboutPage,
});
const values = [
  { icon: BookOpen, title: "Learn", text: "Build knowledge and practical interest in environmental and public health." },
  { icon: Users, title: "Connect", text: "Create a supportive network for environmental health students at MUHAS." },
  { icon: HandHeart, title: "Serve", text: "Turn student energy into meaningful contribution to communities." },
  { icon: Leaf, title: "Protect", text: "Champion healthier, cleaner and more sustainable environments." },
];
function AboutPage() {
  return <><section className="bg-primary text-primary-foreground"><div className="page-shell py-16"><p className="text-xs font-extrabold uppercase tracking-[0.2em] text-highlight">Who we are</p><h1 className="mt-4 max-w-4xl font-display text-5xl leading-tight md:text-6xl">Students united by a healthier tomorrow.</h1><p className="mt-6 max-w-2xl leading-8 text-primary-foreground/75">TEHSA is the Tanzania Environmental Health Students Association at Muhimbili University of Health and Allied Sciences. We bring students together around learning, welfare, leadership and community action.</p></div></section><section className="page-shell py-14"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{values.map(({ icon: Icon, title, text }) => <article key={title} className="surface-card p-6"><Icon className="h-7 w-7 text-primary" /><h2 className="mt-5 font-display text-3xl">{title}</h2><p className="mt-3 text-sm leading-7 text-muted-foreground">{text}</p></article>)}</div><div className="mt-12 rounded-3xl bg-secondary p-8 md:flex md:items-center md:justify-between"><div><h2 className="font-display text-3xl">Add your voice to TEHSA.</h2><p className="mt-2 text-sm text-muted-foreground">Create an account and join the student community after approval.</p></div><Button asChild size="lg" className="mt-6 md:mt-0"><Link to="/auth">Join TEHSA</Link></Button></div></section></>;
}
