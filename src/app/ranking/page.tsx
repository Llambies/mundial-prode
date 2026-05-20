import { prisma } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Trophy, Medal } from "lucide-react";

export const dynamic = "force-dynamic";

function getMedalEmoji(position: number) {
  if (position === 1) return "🥇";
  if (position === 2) return "🥈";
  if (position === 3) return "🥉";
  return null;
}

export default async function RankingPage() {
  const users = await prisma.user.findMany();

  const ranking = await Promise.all(
    users.map(async (user) => {
      const [predPoints, specialPoints] = await Promise.all([
        prisma.prediction.aggregate({
          _sum: { points: true },
          where: { userId: user.id },
        }),
        prisma.specialPred.aggregate({
          _sum: { points: true },
          where: { userId: user.id },
        }),
      ]);

      return {
        id: user.id,
        name: user.name,
        total: (predPoints._sum.points || 0) + (specialPoints._sum.points || 0),
      };
    })
  );

  ranking.sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Ranking</h1>

      {ranking.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No hay puntajes todavía
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {ranking.map((entry, index) => {
            const medal = getMedalEmoji(index + 1);
            const isTop3 = index < 3;

            return (
              <Card
                key={entry.id}
                className={isTop3 ? "border-primary/30" : ""}
              >
                <CardContent className="flex items-center gap-3 p-4">
                  <div className="flex h-8 w-8 items-center justify-center text-lg">
                    {medal || (
                      <span className="text-sm text-muted-foreground">
                        {index + 1}
                      </span>
                    )}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold">{entry.name}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold">{entry.total}</p>
                    <p className="text-xs text-muted-foreground">pts</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
