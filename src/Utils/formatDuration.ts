function formatDuration(input: string): string {
  const regex = /(\d+)\s*hr\s*(\d+)\s*min/;
  const match = input.match(regex);

  if (!match) return "-";

  const hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);

  if (hours === 0 && minutes === 0) return "-";
  if (minutes === 0) return `${hours} hr`;
  if (hours === 0) return `${minutes} min`;

  return `${hours} hr ${minutes} min`;
}
export default formatDuration