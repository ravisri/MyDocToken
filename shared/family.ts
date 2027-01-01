/** Who someone is to the signed-in user. SELF is the user. */
export type Relation =
  | "SELF"
  | "MOTHER"
  | "FATHER"
  | "WIFE"
  | "HUSBAND"
  | "SON"
  | "DAUGHTER"
  | "OTHER"

/** Someone the user books for. */
export type FamilyMember = {
  /** null only for the user, before their first booking. */
  id: string | null
  /** null when the user did not say. */
  relation: Relation | null
  name: string
  age: number | null
  /** 10 digits, without +91 */
  phone: string | null
}

/** GET /me/family. The user comes first, then the others in the order they were added. */
export type FamilyResponse = { members: FamilyMember[] }
