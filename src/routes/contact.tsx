import { createFileRoute } from "@tanstack/react-router";
import { Instagram, Mail, MapPin } from "lucide-react";
import { PageIntro } from "@/components/content";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "Contact TEHSA | MUHAS" }, { name: "description", content: "Contact the Tanzania Environmental Health Students Association at MUHAS." },
    { property: "og:title", content: "Contact TEHSA MUHAS" }, { property: "og:description", content: "Reach TEHSA by email, Instagram or at MUHAS." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: ContactPage,
});
function ContactPage() {
  return <><PageIntro eyebrow="Start a conversation" title="We would love to hear from you." description="For membership, collaboration and association questions, contact TEHSA through any of these channels." /><section className="page-shell grid gap-5 py-12 md:grid-cols-3"><a href="mailto:tehsamuhas1@gmail.com" className="surface-card p-7 hover:border-primary"><Mail className="h-7 w-7 text-primary" /><h2 className="mt-5 font-display text-2xl">Email</h2><p className="mt-2 break-words text-sm text-muted-foreground">tehsamuhas1@gmail.com</p></a><a href="https://www.instagram.com/_tehsamuhas/" target="_blank" rel="noreferrer" className="surface-card p-7 hover:border-primary"><Instagram className="h-7 w-7 text-primary" /><h2 className="mt-5 font-display text-2xl">Instagram</h2><p className="mt-2 text-sm text-muted-foreground">@_tehsamuhas</p></a><div className="surface-card p-7"><MapPin className="h-7 w-7 text-primary" /><h2 className="mt-5 font-display text-2xl">Find us</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Muhimbili University of Health and Allied Sciences<br />Dar es Salaam, Tanzania</p></div></section></>;
}
