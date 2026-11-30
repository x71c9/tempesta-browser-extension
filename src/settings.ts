// Settings of the options page, kept in the browser extension storage

import { api } from "./api.ts";

// 16px suits pixel fonts drawn on a 16px grid (e.g. Mx437): every text of the
// finder then uses that size
export type FontSize = 14 | 16;

export interface Settings {
  fontSize: FontSize;
}

export async function loadSettings(): Promise<Settings> {
  const stored = await api.storage.local.get("fontSize");
  return { fontSize: stored["fontSize"] === 16 ? 16 : 14 };
}

export async function saveSettings(settings: Settings): Promise<void> {
  await api.storage.local.set({ ...settings });
}
