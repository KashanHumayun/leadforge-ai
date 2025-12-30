// API endpoint for email generation
import { LeadInput, GeneratedEmail, PipelineResult } from '../engine/types';
import { LeadSource } from '../engine/sources/source.interface';
import { runPipeline } from '../engine/pipeline';

export async function generateEmail(
  input: LeadInput,
  source: LeadSource
): Promise<PipelineResult> {
  return runPipeline(input, source);
}
