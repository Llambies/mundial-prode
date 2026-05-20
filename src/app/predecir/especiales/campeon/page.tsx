import { getCurrentUser } from "@/lib/get-user";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ChampionForm } from "./champion-form";

export const dynamic = "force-dynamic";

export default async function ChampionPredictPage() {
  const user = await getCurrentUser();

  const existing = await prisma.specialPred.findUnique({
    where: {
      userId_type: { userId: user!.id, type: "CHAMPION" },
    },
  });

  const teams = await prisma.team.findMany({
    orderBy: { name: "asc" },
    include: { group: true },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Elegir campeón</h1>
      <ChampionForm teams={teams} existingTeamId={existing?.predictedTeamId} />
    </div>
  );
}
