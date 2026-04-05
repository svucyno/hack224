import { getSession } from "@/lib/session";
import { getWorkerSelfView } from "@/lib/worker-store";
import { getMissionsForWorkerRegion, type NgoMission } from "@/lib/ngo-store";
import { useWorkerVersion } from "@/hooks/useWorkerVersion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

function statusDisplay(status: NgoMission["status"]): string {
  const map: Record<NgoMission["status"], string> = {
    assigned: "Assigned",
    in_progress: "In progress",
    pending_verification: "Proof pending (authority)",
    completed: "Completed",
    deferred: "Deferred",
  };
  return map[status] ?? status;
}

const severityClass: Record<NgoMission["severity"], string> = {
  low: "bg-slate-500/15 text-slate-700 dark:text-slate-300",
  medium: "bg-amber-500/15 text-amber-800 dark:text-amber-200",
  high: "bg-destructive/15 text-destructive",
};

export default function WorkerMissions() {
  useWorkerVersion();
  const session = getSession();
  const { profile } = getWorkerSelfView(session?.identifier ?? "");
  const missions = getMissionsForWorkerRegion(profile.region);

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-8">
      <div>
        <h2 className="font-heading text-2xl font-bold">My missions</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Assignments near <span className="font-medium text-foreground">{profile.region}</span>. Data is shared with the NGO workspace on this device.
        </p>
      </div>

      <div className="space-y-4">
        {missions.map((m) => (
          <Card key={m.id} className="border-border/70 overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <CardTitle className="font-heading text-lg leading-tight">{m.title}</CardTitle>
                <Badge variant="outline" className={cn("shrink-0 border-0", severityClass[m.severity])}>
                  {m.severity} severity
                </Badge>
              </div>
              <CardDescription>
                {m.region} · Due {new Date(m.dueBy).toLocaleDateString()} · {m.source.replace(/_/g, " ")}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="rounded-md bg-muted px-2 py-1">Status: {statusDisplay(m.status)}</span>
                {m.plasticEstimateKg != null && (
                  <span className="rounded-md bg-muted px-2 py-1">~{m.plasticEstimateKg} kg plastic est.</span>
                )}
              </div>
              {m.notes && <p className="text-muted-foreground">{m.notes}</p>}
            </CardContent>
          </Card>
        ))}
        {missions.length === 0 && (
          <Card className="border-dashed">
            <CardContent className="py-10 text-center text-sm text-muted-foreground">No missions to show.</CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
