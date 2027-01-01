import type { ComponentType } from "react"
import type { Specialization } from "@shared/doctors"
import { Baby, Bone, Ear, Eye, Hand, Stethoscope, Venus } from "lucide-react"

import { ToothIcon } from "@/components/app/ToothIcon"
import type { Language } from "@/stores/language-store"

type SpecializationInfo = {
  icon: ComponentType<{ className?: string }>
  colorClass: string
  name: Record<Language, string>
}

/** Icon, colour and name of each specialization, in the order they are shown. */
export const specializations: Record<Specialization, SpecializationInfo> = {
  GENERAL: {
    icon: Stethoscope,
    colorClass: "bg-secondary text-secondary-foreground",
    name: { en: "General", te: "సాధారణ" },
  },
  CHILDREN: {
    icon: Baby,
    colorClass: "bg-dusk text-dusk-foreground",
    name: { en: "Children", te: "పిల్లలు" },
  },
  WOMEN: {
    icon: Venus,
    colorClass: "bg-info-soft text-info-soft-foreground",
    name: { en: "Women", te: "స్త్రీలు" },
  },
  SKIN: {
    icon: Hand,
    colorClass: "bg-feather text-feather-foreground",
    name: { en: "Skin", te: "చర్మం" },
  },
  TEETH: {
    icon: ToothIcon,
    colorClass: "bg-feather text-feather-foreground",
    name: { en: "Teeth", te: "పళ్ళు" },
  },
  EYES: {
    icon: Eye,
    colorClass: "bg-info-soft text-info-soft-foreground",
    name: { en: "Eyes", te: "కళ్ళు" },
  },
  BONES: {
    icon: Bone,
    colorClass: "bg-dusk text-dusk-foreground",
    name: { en: "Bones", te: "ఎముకలు" },
  },
  ENT: {
    icon: Ear,
    colorClass: "bg-secondary text-secondary-foreground",
    name: { en: "Ear, nose, throat", te: "చెవి, ముక్కు, గొంతు" },
  },
}

export const specializationIds = Object.keys(
  specializations
) as Specialization[]
