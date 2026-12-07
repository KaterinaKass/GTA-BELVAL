import { createFileRoute } from "@tanstack/react-router";
import { Game } from "@/components/game/Game";

const title = "Belval Digital — The Game";
const description =
  "Choose one of four local business owners, walk through Belval to Technoport and play their mission with the Belval Digital crew.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  return <Game />;
}
