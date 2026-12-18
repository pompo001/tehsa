import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getPortalData } from "@/lib/portal-data.functions";
import { useAuth } from "@/components/auth-provider";
import { EmptyState, PageIntro, PublicPostCard } from "@/components/content";
import { Button } from "@/components/ui/button";

const portalQuery = queryOptions({ queryKey: ["member-portal"], queryFn: () => getPortalData({ data: { page: 1 } }) });
export const Route = createFileRoute("/_authenticated/portal")({
  loader: ({ context }) => context.queryClient.ensureQueryData(portalQuery),
  head: () => ({ meta: [
    { title: "My TEHSA | MUHAS" }, { name: "description", content: "Your TEHSA membership and student noticeboard." },
    { property: "og:title", content: "My TEHSA" }, { property: "og:description", content: "Your member portal." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" },
  ] }),
  component: PortalPage,
  pendingComponent: () => <p className="page-shell py-12" role="status">Loading your membership…</p>,
  errorComponent: PortalError,
  notFoundComponent: () => <p className="page-shell py-12">Membership not found.</p>,
});

function PortalError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return <div className="page-shell py-12"><p>Could not load your membership. Please try again.</p><Button className="mt-4" onClick={async () => { await router.invalidate(); reset(); }}>Try again</Button></div>;
}

function PortalPage() {
  const { data } = useSuspenseQuery(portalQuery);
  const { signOut, isAdmin } = useAuth();
  return <><PageIntro eyebrow="Member portal" title={`Welcome, ${data.profile.full_name}`} description={`Membership status: ${data.profile.status}`} />
    <section className="page-shell py-8">
      <div className="mb-8 flex flex-wrap gap-3">{isAdmin && <Button asChild><Link to="/admin">Open dashboard</Link></Button>}<Button variant="outline" onClick={() => void signOut()}>Sign out</Button></div>
      {data.profile.status !== "approved" ? <EmptyState title={data.profile.status === "pending" ? "Awaiting admin approval" : "Membership not approved"} description={data.profile.status === "pending" ? "An admin will review your application. You can still browse the public pages." : "Contact TEHSA for more information about your application."} /> : data.posts.length ? <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">{data.posts.map(post => <PublicPostCard key={post.id} post={post} />)}</div> : <EmptyState title="No posts yet" description="TEHSA updates will appear here." />}
    </section></>;
}