import { getCurrentUser } from "@/lib/get-user";
import { prisma } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import Link from "next/link";
import { CreateLeagueForm } from "./create-league-form";
import { JoinLeagueForm } from "./join-league-form";
import { Users, Plus, LogIn } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LeaguesPage() {
  const user = await getCurrentUser();

  const myLeagues = await prisma.league.findMany({
    where: {
      members: {
        some: { userId: user?.id },
      },
    },
    include: {
      _count: { select: { members: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Ligas</h1>

      <div className="flex gap-2">
        <CreateLeagueForm />
        <JoinLeagueForm />
      </div>

      {myLeagues.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No estás en ninguna liga. ¡Creá una o unite con un código!
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {myLeagues.map((league) => (
            <Link key={league.id} href={`/ligas/${league.id}`}>
              <Card className="cursor-pointer transition-colors hover:border-primary/50">
                <CardContent className="flex items-center gap-3 p-4">
                  <Users className="h-6 w-6 text-primary" />
                  <div className="flex-1">
                    <p className="font-semibold">{league.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {league._count.members} miembros · Código:{" "}
                      <span className="font-mono">{league.inviteCode}</span>
                    </p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
