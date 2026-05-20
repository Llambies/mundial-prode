import { getCurrentUser } from "@/lib/get-user";
import { prisma } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { PredictForm } from "./predict-form";

export const dynamic = "force-dynamic";

export default async function PredictPage() {
  const user = await getCurrentUser();

  const matches = await prisma.match.findMany({
    where: { isFinished: false },
    include: {
      homeTeam: true,
      awayTeam: true,
    },
    orderBy: { date: "asc" },
  });

  const existingPredictions = await prisma.prediction.findMany({
    where: { userId: user?.id },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Predecir partidos</h1>

      {matches.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No hay partidos pendientes para predecir
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {matches.map((match) => {
            const existing = existingPredictions.find(
              (p) => p.matchId === match.id
            );
            return (
              <Card key={match.id}>
                <CardContent className="p-3">
                  <div className="text-center text-xs text-muted-foreground">
                    {new Date(match.date).toLocaleDateString("es-AR", {
                      weekday: "short",
                      day: "numeric",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </div>
                  <div className="mt-1 flex items-center justify-between">
                    <span className="font-semibold text-sm">
                      {match.homeTeam.flagCode} {match.homeTeam.name}
                    </span>
                    <span className="text-muted-foreground">vs</span>
                    <span className="font-semibold text-sm">
                      {match.awayTeam.name} {match.awayTeam.flagCode}
                    </span>
                  </div>
                  <PredictForm
                    matchId={match.id}
                    userId={user?.id || ""}
                    existing={existing || null}
                  />
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
