import { create } from "zustand"
import { persist } from "zustand/middleware"

export type Language = "en" | "te"

type LanguageState = {
  language: Language
  setLanguage: (language: Language) => void
}

/** The chosen language. Saved in the browser, so it survives a refresh. */
export const useLanguageStore = create<LanguageState>()(
  persist(
    (set) => ({
      language: "en",
      setLanguage: (language) => set({ language }),
    }),
    { name: "language" }
  )
)

// Keep <html lang> correct, so screen readers use the right voice.
function updatePageLanguage({ language }: LanguageState) {
  document.documentElement.lang = language
}
updatePageLanguage(useLanguageStore.getState())
useLanguageStore.subscribe(updatePageLanguage)
