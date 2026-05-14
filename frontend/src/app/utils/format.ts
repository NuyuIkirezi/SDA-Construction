export function formatCurrency(value: number): string {
  const abs = Math.abs(value);
  let formatted: string;

  if (abs >= 1_000_000_000) {
    formatted = (value / 1_000_000_000).toFixed(abs % 1_000_000_000 === 0 ? 0 : 1) + 'B';
  } else if (abs >= 1_000_000) {
    formatted = (value / 1_000_000).toFixed(abs % 1_000_000 === 0 ? 0 : 1) + 'M';
  } else if (abs >= 1_000) {
    formatted = (value / 1_000).toFixed(abs % 1_000 === 0 ? 0 : 1) + 'K';
  } else {
    formatted = value.toString();
  }

  return '$' + formatted;
}
