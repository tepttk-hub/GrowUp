import { contextBridge, ipcRenderer } from 'electron'

const growupAPI = {
  saveGame: async (slot: number, data: string) => {
    return ipcRenderer.invoke('growup:saveGame', slot, data)
  },
  loadGame: async (slot: number) => {
    return ipcRenderer.invoke('growup:loadGame', slot)
  },
  listSaveSlots: async () => {
    return ipcRenderer.invoke('growup:listSaveSlots')
  },
  getApplicationVersion: async () => {
    return ipcRenderer.invoke('growup:getApplicationVersion')
  },
} as const

contextBridge.exposeInMainWorld('growup', growupAPI)

export type GrowUpAPI = typeof growupAPI
