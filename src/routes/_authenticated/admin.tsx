import { createFileRoute, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getAdminDashboard } from "@/lib/portal-data.functions";
import { useAuth } from "@/components/auth-provider";
import { PageIntro } from "@/components/content";
import { Button } from "@/components/ui/button";

// The server function verifies admin access before returning any private data.
const adminQuery = queryOptions({ queryKey: ["admin-dashboard"], queryFn: () => getAdminDashboard() });
export const Route = createFileRoute("/_authenticated/admin")({
  loader: ({ context }) => context.queryClient.ensureQueryData(adminQuery),
  head: () => ({ meta: [
    { title: "Admin dashboard | TEHSA MUHAS" }, { name: "description", content: "Private TEHSA administration overview." },
    { property: "og:title", content: "TEHSA administration" }, { property: "og:description", content: "Private admin dashboard." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: AdminPage,
  pendingComponent: () => <p className="page-shell py-12" role="status">Loading dashboard…</p>,
  errorComponent: AdminError,
  notFoundComponent: () => <p className="page-shell py-12">Dashboard not found.</p>,
});

function AdminError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  return <section className="page-shell py-12"><h1 className="font-display text-3xl">Dashboard unavailable</h1><p className="mt-3">{error instanceof Error && error.message.includes("Admin access") ? "Only approved admins can open this page." : "Could not load the dashboard. Please try again."}</p><Button className="mt-4" onClick={async () => { await router.invalidate(); reset(); }}>Try again</Button></section>;
}

function AdminPage() {
  const { data } = useSuspenseQuery(adminQuery);
  const { signOut } = useAuth();
  return <><PageIntro eyebrow="Private administration" title="TEHSA dashboard" description="Membership and noticeboard overview." />
    <section className="page-shell py-8"><Button variant="outline" onClick={() => void signOut()}>Sign out</Button>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">{[{ label: "Members", count: data.profiles?.length ?? 0 }, { label: "Posts", count: data.posts?.length ?? 0 }, { label: "Banners", count: data.banners?.length ?? 0 }].map(item => <div className="surface-card p-6" key={item.label}><h2 className="text-sm font-bold">{item.label}</h2><p className="mt-2 text-3xl font-bold text-primary">{item.count}</p></div>)}</div>
      <h2 className="mt-10 font-display text-3xl">Members</h2><p className="mt-2 text-sm text-muted-foreground">This list is private to admins. Approval and editing controls are not yet available.</p>
      <div className="mt-5 grid gap-4">{data.profiles?.map(profile => <article key={profile.id} className="surface-card p-5"><h3 className="font-bold">{profile.full_name}</h3><p className="mt-1 break-words text-sm">{profile.email} · {profile.registration_number}</p><p className="mt-2 text-sm text-muted-foreground">{profile.year_of_study} · {profile.status}</p></article>)}</div>
    </section></>;
}