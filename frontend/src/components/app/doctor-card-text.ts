import type { Language } from "@/stores/language-store"

const en = {
  km: "km",
  payment: { CLINIC: "pay at clinic", UPI: "pay by UPI" },
  seatsLeft: (count: number) =>
    count === 1 ? "1 token left today" : `${count} tokens left today`,
  fullToday: "Full today",
  fullNext: (day: string) => `Full. Next: ${day}`,
  next: (day: string) => `Next: ${day}`,
  noOpenDays: "No tokens this week",
}

export const doctorCardText: Record<Language, typeof en> = {
  en,
  te: {
    km: "కి.మీ",
    payment: { CLINIC: "క్లినిక్‌లో చెల్లించండి", UPI: "UPI తో చెల్లించండి" },
    seatsLeft: (count) =>
      count === 1 ? "ఈ రోజు 1 టోకెన్ ఉంది" : `ఈ రోజు ${count} టోకెన్లు ఉన్నాయి`,
    fullToday: "ఈ రోజు టోకెన్లు అయిపోయాయి",
    fullNext: (day) => `టోకెన్లు అయిపోయాయి. తర్వాత: ${day}`,
    next: (day) => `తర్వాత: ${day}`,
    noOpenDays: "ఈ వారం టోకెన్లు లేవు",
  },
}
