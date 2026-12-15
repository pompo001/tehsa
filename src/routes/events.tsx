import { createFileRoute } from "@tanstack/react-router";
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { getPublicEvents } from "@/lib/public-data.functions";
import { EmptyState, PageIntro, PublicPostCard } from "@/components/content";

const eventsQuery = queryOptions({ queryKey: ["public-events"], queryFn: () => getPublicEvents() });
export const Route = createFileRoute("/events")({
  loader: ({ context }) => context.queryClient.ensureQueryData(eventsQuery),
  head: () => ({ meta: [
    { title: "Events | TEHSA MUHAS" }, { name: "description", content: "Meet fellow environmental health students at TEHSA MUHAS events." },
    { property: "og:title", content: "TEHSA Events" }, { property: "og:description", content: "Student meetings, learning and environmental health activities at MUHAS." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: EventsPage,
});
function EventsPage() {
  const { data: events } = useSuspenseQuery(eventsQuery);
  return <><PageIntro eyebrow="Learn together" title="Events that bring us together." description="Meet fellow students, exchange ideas and take part in environmental health activities at MUHAS and beyond." /><section className="page-shell py-12">{events.length ? <div className="grid gap-6 md:grid-cols-2">{events.map((event) => <PublicPostCard key={event.id} post={event} />)}</div> : <EmptyState title="No events posted yet" description="Check back soon for the next TEHSA activity." />}</section></>;
}
