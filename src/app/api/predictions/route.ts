import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const predictSchema = z.object({
  matchId: z.string(),
  homeScore: z.number().int().min(0),
  awayScore: z.number().int().min(0),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { matchId, homeScore, awayScore } = predictSchema.parse(body);

    const match = await prisma.match.findUnique({ where: { id: matchId } });
    if (!match || match.isFinished) {
      return NextResponse.json(
        { error: "Partido no disponible" },
        { status: 400 }
      );
    }

    const prediction = await prisma.prediction.upsert({
      where: {
        userId_matchId: {
          userId: session.user.id,
          matchId,
        },
      },
      update: { homeScore, awayScore },
      create: {
        userId: session.user.id,
        matchId,
        homeScore,
        awayScore,
      },
    });

    return NextResponse.json(prediction);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Error del servidor" },
      { status: 500 }
    );
  }
}
