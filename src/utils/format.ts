import { DateTime } from 'luxon'

export function formatPrice(price: number): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(price)
}

export function formatDate(date: string): string {
  const parsedDate = DateTime.fromISO(date)

  if (!parsedDate.isValid) {
    return 'Invalid date'
  }

  return parsedDate.toFormat('LLLL d, yyyy')
}

export function titleCase(value: string): string {
  return value.replace(/\b\w/g, (character) => character.toUpperCase())
}
