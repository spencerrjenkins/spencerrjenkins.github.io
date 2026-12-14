/** The time of day in the house, which follows the clock in San Francisco. */
export type Phase = 'day' | 'dusk' | 'night';

export function phaseAt(date: Date): Phase {
  const hour = Number(
    new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      hourCycle: 'h23',
      timeZone: 'America/Los_Angeles',
    }).format(date),
  );
  if (hour >= 8 && hour < 17) return 'day';
  if ((hour >= 6 && hour < 8) || (hour >= 17 && hour < 19)) return 'dusk';
  return 'night';
}
