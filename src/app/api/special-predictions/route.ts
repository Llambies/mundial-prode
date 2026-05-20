import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { SPECIAL_PRED_TYPES } from "@/lib/constants";
import { z } from "zod";

const schema = z
  .object({
    type: z.enum(SPECIAL_PRED_TYPES),
    predictedTeamId: z.string().optional(),
    predictedPlayer: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.type === "CHAMPION") return !!data.predictedTeamId;
      if (data.type === "TOP_SCORER") return !!data.predictedPlayer;
      return false;
    },
    { message: "Falta el dato de predicción" }
  );

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const data = schema.parse(body);

    const prediction = await prisma.specialPred.upsert({
      where: {
        userId_type: {
          userId: session.user.id,
          type: data.type,
        },
      },
      update: {
        predictedTeamId: data.predictedTeamId || null,
        predictedPlayer: data.predictedPlayer || null,
      },
      create: {
        userId: session.user.id,
        type: data.type,
        predictedTeamId: data.predictedTeamId,
        predictedPlayer: data.predictedPlayer,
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
    return NextResponse.json({ error: "Error del servidor" }, { status: 500 });
  }
}
