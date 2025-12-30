import { LeadSource } from "./source.interface";
import { LeadInput, Prospect } from "../types";

export class MockLeadSource implements LeadSource {
  name = "mock";

  async fetchProspects(input: LeadInput): Promise<Prospect[]> {
    const base: Omit<Prospect, "personalizationNotes">[] = [
      {
        companyName: "Example GmbH",
        companyUrl: input.companyUrl,
        contactName: "Max Mustermann",
        roleTitle: "Head of Operations",
        email: "max@example.com",
        linkedinUrl: "https://www.linkedin.com/in/max-mustermann/",
      },
      {
        companyName: "Sample AG",
        companyUrl: input.companyUrl,
        contactName: "Anna Beispiel",
        roleTitle: "Managing Director",
        email: "anna@sample-ag.de",
        linkedinUrl: "https://www.linkedin.com/in/anna-beispiel/",
      },
    ];

    return base.map((p) => ({
      ...p,
      personalizationNotes: [
        `Company URL: ${input.companyUrl}`,
        `Niche preset: ${input.niche}`,
      ],
    }));
  }
}
