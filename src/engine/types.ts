export type NichePreset = "recruiting" | "b2b_it_services";

export type SenderProfile = {
  senderName: string;
  senderCompany: string;
  senderRole?: string;
  senderWebsite?: string;
};

export type LeadInput = {
  niche: NichePreset;
  companyUrl: string;
  sender: SenderProfile;
};

export type Prospect = {
  companyName: string;
  companyUrl: string;
  contactName?: string;
  roleTitle?: string;
  email?: string;
  linkedinUrl?: string;
  personalizationNotes?: string[];
};

export type GeneratedEmail = {
  subject: string;
  body: string;
};

export type PipelineResult = {
  input: LeadInput;
  prospects: (Prospect & { emailDraft: GeneratedEmail })[];
};
