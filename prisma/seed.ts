import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const groups = [
  {
    name: "A",
    teams: [
      { name: "México", flag: "🇲🇽" },
      { name: "Portugal", flag: "🇵🇹" },
      { name: "Ghana", flag: "🇬🇭" },
      { name: "Nueva Zelanda", flag: "🇳🇿" },
    ],
  },
  {
    name: "B",
    teams: [
      { name: "Canadá", flag: "🇨🇦" },
      { name: "España", flag: "🇪🇸" },
      { name: "Senegal", flag: "🇸🇳" },
      { name: "Emiratos Árabes", flag: "🇦🇪" },
    ],
  },
  {
    name: "C",
    teams: [
      { name: "Argentina", flag: "🇦🇷" },
      { name: "Inglaterra", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿" },
      { name: "Japón", flag: "🇯🇵" },
      { name: "Sudáfrica", flag: "🇿🇦" },
    ],
  },
  {
    name: "D",
    teams: [
      { name: "Estados Unidos", flag: "🇺🇸" },
      { name: "Brasil", flag: "🇧🇷" },
      { name: "Marruecos", flag: "🇲🇦" },
      { name: "China", flag: "🇨🇳" },
    ],
  },
  {
    name: "E",
    teams: [
      { name: "Francia", flag: "🇫🇷" },
      { name: "Alemania", flag: "🇩🇪" },
      { name: "Corea del Sur", flag: "🇰🇷" },
      { name: "Egipto", flag: "🇪🇬" },
    ],
  },
  {
    name: "F",
    teams: [
      { name: "Italia", flag: "🇮🇹" },
      { name: "Uruguay", flag: "🇺🇾" },
      { name: "Nigeria", flag: "🇳🇬" },
      { name: "Australia", flag: "🇦🇺" },
    ],
  },
  {
    name: "G",
    teams: [
      { name: "Países Bajos", flag: "🇳🇱" },
      { name: "Croacia", flag: "🇭🇷" },
      { name: "Camerún", flag: "🇨🇲" },
      { name: "Arabia Saudita", flag: "🇸🇦" },
    ],
  },
  {
    name: "H",
    teams: [
      { name: "Colombia", flag: "🇨🇴" },
      { name: "Bélgica", flag: "🇧🇪" },
      { name: "Irán", flag: "🇮🇷" },
      { name: "Costa de Marfil", flag: "🇨🇮" },
    ],
  },
  {
    name: "I",
    teams: [
      { name: "Chile", flag: "🇨🇱" },
      { name: "Dinamarca", flag: "🇩🇰" },
      { name: "Argelia", flag: "🇩🇿" },
      { name: "Catar", flag: "🇶🇦" },
    ],
  },
  {
    name: "J",
    teams: [
      { name: "Ecuador", flag: "🇪🇨" },
      { name: "Suiza", flag: "🇨🇭" },
      { name: "Túnez", flag: "🇹🇳" },
      { name: "Irak", flag: "🇮🇶" },
    ],
  },
  {
    name: "K",
    teams: [
      { name: "Perú", flag: "🇵🇪" },
      { name: "Suecia", flag: "🇸🇪" },
      { name: "Serbia", flag: "🇷🇸" },
      { name: "Costa Rica", flag: "🇨🇷" },
    ],
  },
  {
    name: "L",
    teams: [
      { name: "Paraguay", flag: "🇵🇾" },
      { name: "Polonia", flag: "🇵🇱" },
      { name: "Ucrania", flag: "🇺🇦" },
      { name: "Panamá", flag: "🇵🇦" },
    ],
  },
];

function generateGroupMatches(
  teams: { id: string }[],
  groupId: string,
  baseDate: Date
) {
  const matches: {
    homeTeamId: string;
    awayTeamId: string;
    date: Date;
    stage: string;
    groupId: string;
  }[] = [];
  const pairs = [
    [0, 1],
    [2, 3],
    [0, 2],
    [1, 3],
    [0, 3],
    [1, 2],
  ];

  pairs.forEach(([h, a], index) => {
    const date = new Date(baseDate);
    date.setDate(date.getDate() + index * 4);
    date.setHours(16 + index * 3, 0, 0, 0);
    matches.push({
      homeTeamId: teams[h].id,
      awayTeamId: teams[a].id,
      date,
      stage: "FASE_GRUPOS",
      groupId,
    });
  });

  return matches;
}

async function main() {
  console.log("🌱 Iniciando seed...");

  await prisma.prediction.deleteMany();
  await prisma.specialPred.deleteMany();
  await prisma.match.deleteMany();
  await prisma.team.deleteMany();
  await prisma.group.deleteMany();
  await prisma.user.deleteMany();

  const admin = await prisma.user.create({
    data: {
      name: "Admin",
      email: "admin@prode.com",
      password: await bcrypt.hash("admin123", 12),
      isAdmin: true,
    },
  });
  console.log("✅ Admin creado: admin@prode.com / admin123");

  const baseDate = new Date("2026-06-11T12:00:00Z");

  for (const group of groups) {
    const createdGroup = await prisma.group.create({
      data: { name: group.name },
    });

    const createdTeams = [];
    for (const team of group.teams) {
      const createdTeam = await prisma.team.create({
        data: {
          name: team.name,
          flagCode: team.flag,
          groupId: createdGroup.id,
        },
      });
      createdTeams.push(createdTeam);
    }

    const matchData = generateGroupMatches(
      createdTeams,
      createdGroup.id,
      baseDate
    );

    for (const match of matchData) {
      await prisma.match.create({ data: match });
    }

    console.log(
      `✅ Grupo ${group.name} creado con ${group.teams.length} equipos`
    );
  }

  const matchCount = await prisma.match.count();
  console.log(
    `\n🎉 Seed completo: 12 grupos, 48 equipos, ${matchCount} partidos`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
