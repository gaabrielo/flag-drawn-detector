export const FLAG_EMOJIS = [
  '🇧🇷',
  '🇨🇦',
  '🇯🇵',
  '🇫🇷',
  '🇩🇪',
  '🇮🇹',
  '🇦🇷',
  '🇺🇸',
  '🇬🇧',
  '🇲🇽',
  '🇰🇷',
  '🇵🇹',
  '🇸🇦',
  '🇹🇷',
];

export function codeToFlagEmoji(code: string): string {
  return code
    .toUpperCase()
    .split('')
    .map((c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
    .join('');
}
