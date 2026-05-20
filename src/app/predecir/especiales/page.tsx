import { getCurrentUser } from "@/lib/get-user";
import { prisma } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { Star } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function SpecialPredictPage() {
  const user = await getCurrentUser();

  const teams = await prisma.team.findMany({
    include: { group: true },
    orderBy: { name: "asc" },
  });

  const mySpecials = await prisma.specialPred.findMany({
    where: { userId: user?.id },
  });

  const championPred = mySpecials.find((p) => p.type === "CHAMPION");
  const topScorerPred = mySpecials.find((p) => p.type === "TOP_SCORER");

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Predicciones especiales</h1>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Star className="h-5 w-5 text-primary" />
            Campeón del mundo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-sm text-muted-foreground">
            Elegí qué selección va a salir campeona. ¡10 puntos extras!
          </p>
          {championPred ? (
            <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-center">
              <p className="text-sm text-muted-foreground">Tu predicción:</p>
              <p className="text-lg font-bold">
                {teams.find((t) => t.id === championPred.predictedTeamId)
                  ?.flagCode}{" "}
                {teams.find((t) => t.id === championPred.predictedTeamId)
                  ?.name || "No definido"}
              </p>
            </div>
          ) : (
            <Link href="/predecir/especiales/campeon">
              <Card className="cursor-pointer border-dashed p-4 text-center transition-colors hover:border-primary/50">
                <p className="text-muted-foreground">
                  + Elegir campeón
                </p>
              </Card>
            </Link>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Star className="h-5 w-5 text-primary" />
            Goleador del torneo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-3 text-sm text-muted-foreground">
            Elegí al goleador del mundial. ¡7 puntos extras!
          </p>
          {topScorerPred ? (
            <div className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-center">
              <p className="text-sm text-muted-foreground">Tu predicción:</p>
              <p className="text-lg font-bold">
                {topScorerPred.predictedPlayer || "No definido"}
              </p>
            </div>
          ) : (
            <Link href="/predecir/especiales/goleador">
              <Card className="cursor-pointer border-dashed p-4 text-center transition-colors hover:border-primary/50">
                <p className="text-muted-foreground">
                  + Elegir goleador
                </p>
              </Card>
            </Link>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
