import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/progress")({
  head: () => ({ meta: [{ title: "Progress · PythoCode" }, { name: "description", content: "Detailed mastery and activity views are coming in Build 2, with no invented progress data in Build 1." }, { property: "og:title", content: "Progress · PythoCode" }, { property: "og:description", content: "Detailed progress views are coming in the next build." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ProgressPage,
});

function ProgressPage() {
  return <div className="page-container max-w-3xl"><div className="flex size-11 items-center justify-center rounded-md bg-accent text-primary"><LineChart className="size-5" aria-hidden="true" /></div><h1 className="mt-6 text-3xl font-semibold tracking-tight">Progress</h1><p className="mt-4 max-w-xl text-muted-foreground">Progress insights are coming in the next build.</p><div className="mt-8 flex flex-wrap gap-3"><Button asChild><Link to="/">See current summary<ArrowRight aria-hidden="true" /></Link></Button><Button variant="outline" asChild><Link to="/learn">Review curriculum</Link></Button></div></div>;
}
