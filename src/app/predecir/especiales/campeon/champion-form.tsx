"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

interface Team {
  id: string;
  name: string;
  flagCode: string;
  group: { name: string };
}

export function ChampionForm({
  teams,
  existingTeamId,
}: {
  teams: Team[];
  existingTeamId?: string | null;
}) {
  const router = useRouter();
  const [selectedId, setSelectedId] = useState(existingTeamId || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!selectedId) return;
    setLoading(true);

    await fetch("/api/special-predictions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "CHAMPION",
        predictedTeamId: selectedId,
      }),
    });

    setLoading(false);
    router.push("/predecir/especiales");
    router.refresh();
  };

  return (
    <div>
      <div className="grid grid-cols-2 gap-2">
        {teams.map((team) => (
          <Card
            key={team.id}
            className={`cursor-pointer transition-colors ${
              selectedId === team.id
                ? "border-primary bg-primary/10"
                : "hover:border-primary/30"
            }`}
            onClick={() => setSelectedId(team.id)}
          >
            <CardContent className="p-3 text-center">
              <p className="text-2xl">{team.flagCode}</p>
              <p className="mt-1 text-sm font-medium">{team.name}</p>
              <p className="text-xs text-muted-foreground">
                Grupo {team.group.name}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
      <Button
        className="mt-4 w-full"
        onClick={handleSave}
        disabled={!selectedId || loading}
      >
        {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
        Guardar predicción
      </Button>
    </div>
  );
}
