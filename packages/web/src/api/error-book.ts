import { apiGet, apiPut } from './client'
import type { ErrorBookItem, ErrorStats } from '@little-flower/shared'

export async function getErrorBook(mastered?: boolean): Promise<{
  items: ErrorBookItem[]
  stats: ErrorStats
}> {
  const query = mastered !== undefined ? `?mastered=${mastered ? '1' : '0'}` : ''
  return apiGet(`/error-book${query}`)
}

export async function toggleMastered(id: number, mastered: boolean): Promise<void> {
  return apiPut(`/error-book/${id}/master`, { mastered })
}
