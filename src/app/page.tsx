import { getCurrentUser } from "@/lib/get-user";
import { prisma } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Trophy, Target, Calendar, Users } from "lucide-react";
import Link from "next/link";

export default async function DashboardPage() {
  const user = await getCurrentUser();

  const [totalPoints, predictionsCount, upcomingMatches] = await Promise.all([
    prisma.prediction.aggregate({
      _sum: { points: true },
      where: { userId: user?.id },
    }),
    prisma.prediction.count({
      where: { userId: user?.id },
    }),
    prisma.match.count({
      where: {
        isFinished: false,
        date: { gte: new Date() },
      },
    }),
  ]);

  const specialPoints = await prisma.specialPred.aggregate({
    _sum: { points: true },
    where: { userId: user?.id },
  });

  const myPoints =
    (totalPoints._sum.points || 0) + (specialPoints._sum.points || 0);

  const nextMatch = await prisma.match.findFirst({
    where: { isFinished: false, date: { gte: new Date() } },
    orderBy: { date: "asc" },
    include: {
      homeTeam: true,
      awayTeam: true,
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">
        Hola, {user?.name?.split(" ")[0]} 👋
      </h1>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Trophy className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-bold">{myPoints}</p>
              <p className="text-xs text-muted-foreground">Mis puntos</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <Target className="h-8 w-8 text-primary" />
            <div>
              <p className="text-2xl font-bold">{predictionsCount}</p>
              <p className="text-xs text-muted-foreground">Pronósticos</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {nextMatch && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Calendar className="h-5 w-5 text-primary" />
              Próximo partido
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold">
                {nextMatch.homeTeam.flagCode} {nextMatch.homeTeam.name}
              </span>
              <span className="text-muted-foreground">vs</span>
              <span className="text-lg font-semibold">
                {nextMatch.awayTeam.name} {nextMatch.awayTeam.flagCode}
              </span>
            </div>
            <p className="mt-2 text-center text-sm text-muted-foreground">
              {new Date(nextMatch.date).toLocaleDateString("es-AR", {
                weekday: "long",
                day: "numeric",
                month: "long",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </CardContent>
        </Card>
      )}

      <div className="flex gap-3">
        <Link href="/predecir" className="flex-1">
          <Card className="cursor-pointer transition-colors hover:border-primary/50">
            <CardContent className="flex items-center gap-3 p-4">
              <Target className="h-6 w-6 text-primary" />
              <span className="font-medium">Predecir partidos</span>
            </CardContent>
          </Card>
        </Link>
        <Link href="/ranking" className="flex-1">
          <Card className="cursor-pointer transition-colors hover:border-primary/50">
            <CardContent className="flex items-center gap-3 p-4">
              <Users className="h-6 w-6 text-primary" />
              <span className="font-medium">Ver ranking</span>
            </CardContent>
          </Card>
        </Link>
      </div>
    </div>
  );
}
