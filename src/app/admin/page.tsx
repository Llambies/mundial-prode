import { getCurrentUser } from "@/lib/get-user";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { AdminMatchForm } from "./admin-match-form";
import { AdminResultForm } from "./admin-result-form";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();

  if (!user?.isAdmin) {
    redirect("/");
  }

  const matches = await prisma.match.findMany({
    include: {
      homeTeam: true,
      awayTeam: true,
    },
    orderBy: { date: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Panel Admin</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Cargar resultado</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {matches.map((match) => (
            <AdminResultForm key={match.id} match={match} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
