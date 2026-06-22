import { create } from 'zustand'
import { getUserSettings, updateUserSettings } from '@/api/user-settings'

interface UserState {
  name: string
  examTime: string | null
  loaded: boolean
  fetch: () => Promise<void>
  setName: (name: string) => Promise<void>
  setExamTime: (time: string) => Promise<void>
}

export const useUserStore = create<UserState>((set) => ({
  name: '',
  examTime: null,
  loaded: false,

  fetch: async () => {
    try {
      const s = await getUserSettings()
      set({ name: s.name, examTime: s.examTime, loaded: true })
    } catch {
      set({ loaded: true })
    }
  },

  setName: async (name: string) => {
    await updateUserSettings({ name })
    set({ name })
  },

  setExamTime: async (time: string) => {
    await updateUserSettings({ examTime: time })
    set({ examTime: time })
  },
}))
