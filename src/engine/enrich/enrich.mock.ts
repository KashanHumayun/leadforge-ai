import { Prospect } from "../types";

export async function enrichProspects(prospects: Prospect[]): Promise<Prospect[]> {
  return prospects.map((p) => ({
    ...p,
    personalizationNotes: [
      ...(p.personalizationNotes || []),
      "Enrichment step: mock enrichment completed",
    ],
  }));
}
