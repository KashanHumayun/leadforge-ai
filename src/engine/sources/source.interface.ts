import { LeadInput, Prospect } from "../types";

export interface LeadSource {
  name: string;
  fetchProspects(input: LeadInput): Promise<Prospect[]>;
}
