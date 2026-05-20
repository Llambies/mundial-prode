import { getCurrentUser } from "@/lib/get-user";
import { prisma } from "@/lib/db";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ScorerForm } from "./scorer-form";

export const dynamic = "force-dynamic";

export default async function ScorerPredictPage() {
  const user = await getCurrentUser();

  const existing = await prisma.specialPred.findUnique({
    where: {
      userId_type: { userId: user!.id, type: "TOP_SCORER" },
    },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Elegir goleador</h1>
      <ScorerForm existingPlayer={existing?.predictedPlayer} />
    </div>
  );
}
