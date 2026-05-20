export const SCORING = {
  EXACT_SCORE: 3,
  CORRECT_RESULT: 1,
  CHAMPION: 10,
  TOP_SCORER: 7,
} as const;

export const STAGES = [
  "FASE_GRUPOS",
  "DIECISEISAVOS",
  "OCTAVOS",
  "CUARTOS",
  "SEMIFINAL",
  "TERCER_PUESTO",
  "FINAL",
] as const;

export const SPECIAL_PRED_TYPES = ["CHAMPION", "TOP_SCORER"] as const;
