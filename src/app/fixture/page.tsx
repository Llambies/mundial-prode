import { prisma } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function FixturePage() {
  const groups = await prisma.group.findMany({
    include: {
      teams: true,
    },
    orderBy: { name: "asc" },
  });

  const matches = await prisma.match.findMany({
    include: {
      homeTeam: true,
      awayTeam: true,
    },
    orderBy: { date: "asc" },
  });

  const groupedMatches: Record<string, typeof matches> = {};
  for (const match of matches) {
    const key = match.stage;
    if (!groupedMatches[key]) groupedMatches[key] = [];
    groupedMatches[key].push(match);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Fixture</h1>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Grupos</h2>
        <div className="grid grid-cols-2 gap-2">
          {groups.map((group) => (
            <Link key={group.id} href={`#grupo-${group.name}`}>
              <Card className="cursor-pointer transition-colors hover:border-primary/50">
                <CardContent className="p-3 text-center">
                  <p className="font-semibold">Grupo {group.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {group.teams.length} equipos
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {groups.map((group) => (
          <div key={group.id} id={`grupo-${group.name}`}>
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Grupo {group.name}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {group.teams.map((team) => (
                    <div
                      key={team.id}
                      className="flex items-center justify-between rounded-lg border border-border p-2"
                    >
                      <span>
                        {team.flagCode} {team.name}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>

      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Partidos</h2>
        {Object.entries(groupedMatches).map(([stage, stageMatches]) => (
          <div key={stage}>
            <h3 className="mb-2 text-sm font-semibold text-muted-foreground">
              {stage.replace("_", " ")}
            </h3>
            <div className="space-y-2">
              {stageMatches.map((match) => (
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
                      <span className="font-semibold">
                        {match.homeTeam.flagCode} {match.homeTeam.name}
                      </span>
                      {match.isFinished ? (
                        <span className="text-lg font-bold">
                          {match.homeScore} - {match.awayScore}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">vs</span>
                      )}
                      <span className="font-semibold text-right">
                        {match.awayTeam.name} {match.awayTeam.flagCode}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
