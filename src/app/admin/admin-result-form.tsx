"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface Props {
  match: {
    id: string;
    homeScore: number | null;
    awayScore: number | null;
    isFinished: boolean;
    homeTeam: { name: string; flagCode: string };
    awayTeam: { name: string; flagCode: string };
  };
}

export function AdminResultForm({ match }: Props) {
  const router = useRouter();
  const [homeScore, setHomeScore] = useState(match.homeScore ?? 0);
  const [awayScore, setAwayScore] = useState(match.awayScore ?? 0);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    await fetch("/api/admin/results", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        matchId: match.id,
        homeScore,
        awayScore,
      }),
    });

    setLoading(false);
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={cn(
        "rounded-lg border p-3 transition-colors",
        match.isFinished && "border-primary/30 bg-primary/10"
      )}
    >
      <div className="flex items-center justify-between text-sm">
        <span>
          {match.homeTeam.flagCode} {match.homeTeam.name}
        </span>
        <span className="text-muted-foreground">vs</span>
        <span>
          {match.awayTeam.name} {match.awayTeam.flagCode}
        </span>
      </div>
      <div className="mt-2 flex items-center justify-center gap-2">
        <Input
          type="number"
          min={0}
          value={homeScore}
          onChange={(e) => setHomeScore(Number(e.target.value))}
          className="w-14 text-center"
        />
        <span>-</span>
        <Input
          type="number"
          min={0}
          value={awayScore}
          onChange={(e) => setAwayScore(Number(e.target.value))}
          className="w-14 text-center"
        />
        <Button type="submit" size="sm" disabled={loading}>
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : match.isFinished ? (
            "Actualizar"
          ) : (
            "Cargar"
          )}
        </Button>
      </div>
    </form>
  );
}
