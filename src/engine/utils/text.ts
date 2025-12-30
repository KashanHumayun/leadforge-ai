export function safeJoin(lines: string[] | undefined): string {
  if (!lines || lines.length === 0) return "";
  return lines.filter(Boolean).join("\n");
}
