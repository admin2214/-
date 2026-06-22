import { apiGet, apiPut } from './client'
import type { UserSettings } from '@little-flower/shared'

export async function getUserSettings(): Promise<UserSettings> {
  return apiGet('/user/settings')
}

export async function updateUserSettings(data: Partial<UserSettings>): Promise<void> {
  return apiPut('/user/settings', data)
}
