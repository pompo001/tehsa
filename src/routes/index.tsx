import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lovers' Game – Play together" },
      { name: "description", content: "A sweet two-player couples game: quiz, tic-tac-toe and dares. Winner plans the date." },
      { property: "og:title", content: "Lovers' Game – Play together" },
      { property: "og:description", content: "Quiz, tic-tac-toe and dares for couples. Winner plans the date." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

// The whole game lives in one self-contained file: public/lovers-game.html
function Index() {
  return <iframe src="/lovers-game.html" title="Lovers' Game" className="fixed inset-0 h-full w-full border-0" />;
}
