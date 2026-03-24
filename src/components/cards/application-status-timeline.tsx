import { CheckCircle2, Clock3, CircleDot } from "lucide-react";
import { cn } from "@/lib/utils";

type Stage = "Submitted" | "Under Review" | "Decision" | "Enrolled";

const STAGES: Stage[] = ["Submitted", "Under Review", "Decision", "Enrolled"];

function normalizeStatus(status: string): Stage {
  const lower = status.toLowerCase();
  if (lower.includes("accept") || lower.includes("decision")) return "Decision";
  if (lower.includes("review") || lower.includes("pending")) return "Under Review";
  if (lower.includes("enrolled")) return "Enrolled";
  return "Submitted";
}

export function ApplicationStatusTimeline({ status }: { status: string }) {
  const current = normalizeStatus(status);
  const currentIndex = STAGES.indexOf(current);

  return (
    <ol className="space-y-4">
      {STAGES.map((stage, index) => {
        const complete = index < currentIndex;
        const active = index === currentIndex;

        return (
          <li key={stage} className="flex items-start gap-3">
            <div className="mt-0.5">
              {complete ? (
                <CheckCircle2 className="size-5 text-emerald-600" />
              ) : active ? (
                <Clock3 className="size-5 text-primary" />
              ) : (
                <CircleDot className="size-5 text-muted-foreground" />
              )}
            </div>
            <div>
              <p className={cn("font-medium", active ? "text-foreground" : "text-muted-foreground")}>
                {stage}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
