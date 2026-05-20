import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { z } from "zod";

const schema = z.object({
  name: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
});

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { name } = schema.parse(body);

    const inviteCode = Math.random().toString(36).substring(2, 8).toUpperCase();

    const league = await prisma.league.create({
      data: {
        name,
        inviteCode,
        createdById: session.user.id,
        members: {
          create: {
            userId: session.user.id,
          },
        },
      },
      include: {
        members: true,
      },
    });

    return NextResponse.json(league, { status: 201 });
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
