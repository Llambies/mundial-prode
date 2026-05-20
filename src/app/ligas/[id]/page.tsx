import { getCurrentUser } from "@/lib/get-user";
import { prisma } from "@/lib/db";
import { notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";

export const dynamic = "force-dynamic";

function getMedalEmoji(position: number) {
  if (position === 1) return "🥇";
  if (position === 2) return "🥈";
  if (position === 3) return "🥉";
  return null;
}

export default async function LeaguePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const user = await getCurrentUser();

  const league = await prisma.league.findUnique({
    where: { id },
    include: {
      members: {
        include: { user: true },
      },
    },
  });

  if (!league) notFound();

  const isMember = league.members.some((m) => m.userId === user?.id);
  if (!isMember) notFound();

  const ranking = await Promise.all(
    league.members.map(async (member) => {
      const [predPoints, specialPoints] = await Promise.all([
        prisma.prediction.aggregate({
          _sum: { points: true },
          where: { userId: member.userId },
        }),
        prisma.specialPred.aggregate({
          _sum: { points: true },
          where: { userId: member.userId },
        }),
      ]);

      return {
        id: member.userId,
        name: member.user.name,
        total:
          (predPoints._sum.points || 0) + (specialPoints._sum.points || 0),
      };
    })
  );

  ranking.sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">{league.name}</h1>
        <p className="text-sm text-muted-foreground">
          Código:{" "}
          <span className="font-mono">{league.inviteCode}</span> ·{" "}
          {league.members.length} miembros
        </p>
      </div>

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

            return (
              <Card
                key={entry.id}
                className={index < 3 ? "border-primary/30" : ""}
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
