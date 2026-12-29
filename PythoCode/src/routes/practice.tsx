import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Target } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/practice")({
  head: () => ({ meta: [{ title: "Practice · PythoCode" }, { name: "description", content: "Practice is coming in Build 2. Build 1 keeps this state honest and shows no invented activity." }, { property: "og:title", content: "Practice · PythoCode" }, { property: "og:description", content: "Practice is coming in the next build." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: PracticePage,
});

function PracticePage() {
  return <div className="page-container max-w-3xl"><div className="flex size-11 items-center justify-center rounded-md bg-accent text-primary"><Target className="size-5" aria-hidden="true" /></div><h1 className="mt-6 text-3xl font-semibold tracking-tight">Practice</h1><p className="mt-4 max-w-xl text-muted-foreground">Practice is coming in the next build.</p><div className="mt-8 flex flex-wrap gap-3"><Button asChild><Link to="/learn">Continue learning<ArrowRight aria-hidden="true" /></Link></Button><Button variant="outline" asChild><Link to="/code">Open the playground</Link></Button></div></div>;
}
