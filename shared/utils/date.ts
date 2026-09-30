export function formatDate(date: string, locale: string): string {
  const value = new Date(date)
  if (Number.isNaN(value.getTime())) return date

  return new Intl.DateTimeFormat(locale, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(value)
}
