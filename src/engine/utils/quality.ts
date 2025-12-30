export function hasQualityIssues(emailBody: string, prospectName: string): { hasIssues: boolean; issues: string[] } {
  const issues: string[] = [];

  // Check for brackets/placeholders
  if (emailBody.includes("[") || emailBody.includes("]")) {
    issues.push("Contains placeholder brackets");
  }

  // Check for common placeholder phrases
  if (emailBody.includes("mention")) {
    issues.push("Contains placeholder text 'mention'");
  }

  // Check for prospect name used as sender (common mistake)
  if (emailBody.toLowerCase().includes(`my name is ${prospectName.toLowerCase()}`)) {
    issues.push(`Uses prospect name '${prospectName}' as sender`);
  }

  return {
    hasIssues: issues.length > 0,
    issues
  };
}

export function stripMarkdownJson(text: string): string {
  const jsonMatch = text.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    return jsonMatch[1].trim();
  }
  return text;
}
