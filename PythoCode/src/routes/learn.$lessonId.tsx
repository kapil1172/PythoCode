import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Clock3 } from "lucide-react";
import { LessonPlayer } from "@/components/learning/lesson-player";
import { getLessonMeta } from "@/data/curriculum";
import { getLesson } from "@/data/lessons";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/learn/$lessonId")({
  loader: ({ params }) => {
    if (!getLessonMeta(params.lessonId)) throw notFound();
  },
  head: ({ params }) => {
    const lesson = getLesson(params.lessonId);
    return {
      meta: [
        { title: `${lesson?.title ?? "Lesson"} · PythoCode` },
        { name: "description", content: lesson?.description ?? "A structured Python lesson." },
        { property: "og:title", content: `${lesson?.title ?? "Lesson"} · PythoCode` },
        { property: "og:description", content: lesson?.description ?? "Learn Python by doing." },
        { property: "og:type", content: "article" },
        { name: "twitter:card", content: "summary" },
      ],
    };
  },
  component: LessonRoute,
});

function LessonRoute() {
  const { lessonId } = Route.useParams();
  const lesson = getLesson(lessonId);
  const meta = getLessonMeta(lessonId);
  if (!lesson)
    return (
      <div className="page-container max-w-3xl">
        <Clock3 className="size-8 text-muted-foreground" aria-hidden="true" />
        <h1 className="mt-5 text-2xl font-semibold">{meta?.title ?? "Lesson"} is coming soon</h1>
        <p className="mt-3 text-muted-foreground">This lesson is coming in a later build.</p>
        <Button asChild className="mt-6" variant="outline">
          <Link to="/learn">
            <ArrowLeft aria-hidden="true" />
            Back to curriculum
          </Link>
        </Button>
      </div>
    );
  return <LessonPlayer key={lesson.id} lesson={lesson} />;
}
