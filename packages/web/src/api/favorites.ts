import { apiGet, apiPost, apiDelete } from './client'
import type { FavoriteItem } from '@little-flower/shared'

export async function addFavorite(questionId: number): Promise<{ favorited: boolean; id: number }> {
  return apiPost(`/favorites/${questionId}`)
}

export async function removeFavorite(questionId: number): Promise<{ favorited: boolean }> {
  return apiDelete(`/favorites/${questionId}`)
}

export async function checkFavorite(questionId: number): Promise<{ favorited: boolean }> {
  return apiGet(`/favorites/check/${questionId}`)
}

export async function getFavorites(bankId?: number): Promise<{ items: FavoriteItem[]; total: number }> {
  const query = bankId ? `?bankId=${bankId}` : ''
  return apiGet(`/favorites${query}`)
}
