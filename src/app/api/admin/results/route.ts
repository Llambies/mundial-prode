import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { SCORING } from "@/lib/constants";
import { z } from "zod";

const schema = z.object({
  matchId: z.string(),
  homeScore: z.number().int().min(0),
  awayScore: z.number().int().min(0),
});

function calculatePoints(
  predHome: number,
  predAway: number,
  realHome: number,
  realAway: number
): number {
  if (predHome === realHome && predAway === realAway) {
    return SCORING.EXACT_SCORE;
  }

  const predResult = Math.sign(predHome - predAway);
  const realResult = Math.sign(realHome - realAway);

  if (predResult === realResult) {
    return SCORING.CORRECT_RESULT;
  }

  return 0;
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user?.isAdmin) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { matchId, homeScore, awayScore } = schema.parse(body);

    await prisma.match.update({
      where: { id: matchId },
      data: {
        homeScore,
        awayScore,
        isFinished: true,
      },
    });

    const predictions = await prisma.prediction.findMany({
      where: { matchId },
    });

    for (const pred of predictions) {
      const points = calculatePoints(
        pred.homeScore,
        pred.awayScore,
        homeScore,
        awayScore
      );

      await prisma.prediction.update({
        where: { id: pred.id },
        data: { points },
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.issues[0].message },
        { status: 400 }
      );
    }
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 });
  }
}
