export function formatMiddleTruncate(text: string, maxLength = 28): string {
  const trimmed = text.trim();
  if (!trimmed || trimmed.length <= maxLength) {
    return trimmed;
  }
  const safeMax = Math.max(8, maxLength);
  const ellipsis = "...";
  const keep = safeMax - ellipsis.length;
  const head = Math.ceil(keep * 0.55);
  const tail = Math.floor(keep * 0.45);
  return `${trimmed.slice(0, head)}${ellipsis}${trimmed.slice(trimmed.length - tail)}`;
}
