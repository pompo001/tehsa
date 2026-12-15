import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getPublicOpportunities } from "@/lib/public-data.functions";
import { EmptyState, PageIntro, PublicPostCard } from "@/components/content";

const opportunitiesQuery = queryOptions({ queryKey: ["public-opportunities"], queryFn: () => getPublicOpportunities() });
export const Route = createFileRoute("/opportunities")({
  loader: ({ context }) => context.queryClient.ensureQueryData(opportunitiesQuery),
  head: () => ({ meta: [
    { title: "Student Opportunities | TEHSA MUHAS" }, { name: "description", content: "Volunteering, learning and development opportunities for TEHSA students." },
    { property: "og:title", content: "TEHSA Student Opportunities" }, { property: "og:description", content: "Discover opportunities shared by TEHSA MUHAS." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: OpportunitiesPage,
});
function OpportunitiesPage() {
  const { data: opportunities } = useSuspenseQuery(opportunitiesQuery);
  return <><PageIntro eyebrow="Grow your future" title="Opportunities to learn and contribute." description="Explore student volunteering, training and development opportunities shared by the association." /><section className="page-shell py-12">{opportunities.length ? <div className="grid gap-6 md:grid-cols-2">{opportunities.map((item) => <PublicPostCard key={item.id} post={item} />)}</div> : <EmptyState title="No opportunities posted yet" description="New student opportunities will appear here." />}</section></>;
}
