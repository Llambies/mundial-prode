"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

const suggestions = [
  "Lionel Messi",
  "Kylian Mbappé",
  "Erling Haaland",
  "Vinícius Jr.",
  "Julián Álvarez",
  "Harry Kane",
  "Lautaro Martínez",
  "Lamine Yamal",
  "Cristiano Ronaldo",
  "Rodrygo",
  "Federico Valverde",
  "Jude Bellingham",
  "Raphinha",
  "Endrick",
  "Phil Foden",
];

export function ScorerForm({
  existingPlayer,
}: {
  existingPlayer?: string | null;
}) {
  const router = useRouter();
  const [player, setPlayer] = useState(existingPlayer || "");
  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    if (!player.trim()) return;
    setLoading(true);

    await fetch("/api/special-predictions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "TOP_SCORER",
        predictedPlayer: player.trim(),
      }),
    });

    setLoading(false);
    router.push("/predecir/especiales");
    router.refresh();
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardContent className="space-y-3 p-4">
          <Label htmlFor="player">Nombre del jugador</Label>
          <Input
            id="player"
            value={player}
            onChange={(e) => setPlayer(e.target.value)}
            placeholder="Ej: Lionel Messi"
          />
          <Button
            className="w-full"
            onClick={handleSave}
            disabled={!player.trim() || loading}
          >
            {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
            Guardar predicción
          </Button>
        </CardContent>
      </Card>

      <div>
        <h3 className="mb-2 text-sm font-medium text-muted-foreground">
          Sugerencias
        </h3>
        <div className="flex flex-wrap gap-2">
          {suggestions.map((s) => (
            <button
              key={s}
              onClick={() => setPlayer(s)}
              className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                player === s
                  ? "border-primary bg-primary/20 text-primary"
                  : "border-border hover:border-primary/50"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
