export function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(value))
}

export function toIsoFromDateTimeLocal(value: string): string | undefined {
  if (!value) return undefined
  return new Date(value).toISOString()
}
