import "dotenv/config"
import { z } from "zod"

const databaseUrl = z.url({
  protocol: /^postgres(ql)?$/,
  error: "must be a PostgreSQL connection string (see .env.example)",
})

const requiredText = z.string({ error: "is required (see .env.example)" })

/** "https://a.com, https://b.com" becomes ["https://a.com", "https://b.com"] */
const originList = z
  .string()
  .default("")
  .transform((text) =>
    text
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item !== "")
  )
  .pipe(
    z.array(
      z.string().refine(
        (item) =>
          /^https?:/.test(item) &&
          URL.canParse(item) &&
          new URL(item).origin === item,
        "each site must look like https://example.com, with no path or slash at the end"
      )
    )
  )

const envSchema = z.object({
  DATABASE_URL: databaseUrl,
  DATABASE_MIGRATION_URL: databaseUrl.optional(),
  DATABASE_POOL_MAX: z.coerce.number().int().min(1).max(100).default(5),
  GOOGLE_CLIENT_ID: requiredText,
  GOOGLE_CLIENT_SECRET: requiredText,
  CORS_ORIGINS: originList,
  UPI_BOOKING_ENABLED: z.enum(["true", "false"]).default("false").transform((text) => text === "true"),
  DEV_SIGN_IN_ENABLED: z.enum(["true", "false"]).default("false").transform((text) => text === "true"),
  NODE_ENV: z.string().optional(),
  IMAGE_STORE_UPLOAD_URL: z
    .url({ protocol: /^https?$/ })
    .regex(/\/upload$/, "must end with /upload (see docs/deployment.md)")
    .optional(),
  IMAGE_STORE_KEY: z.string().optional(),
  IMAGE_STORE_SECRET: z.string().optional(),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
}).superRefine((settings, context) => {
  if (settings.DEV_SIGN_IN_ENABLED && settings.NODE_ENV === "production") {
    context.addIssue({
      code: "custom",
      path: ["DEV_SIGN_IN_ENABLED"],
      message: "must be off in production. It lets anyone sign in without Google",
    })
  }

  const names = ["IMAGE_STORE_UPLOAD_URL", "IMAGE_STORE_KEY", "IMAGE_STORE_SECRET"] as const
  const missing = names.filter((name) => settings[name] === undefined)
  if (missing.length === names.length) return
  for (const name of missing) {
    context.addIssue({
      code: "custom",
      path: [name],
      message: "is missing. Set all three IMAGE_STORE settings, or none",
    })
  }
})

// A setting left blank counts as not set, so its default applies.
const filledSettings = Object.fromEntries(
  Object.entries(process.env).filter(([, value]) => value?.trim())
)

const result = envSchema.safeParse(filledSettings)

if (!result.success) {
  console.error(
    "Cannot start. Fix these settings in backend/.env or on your host:"
  )
  for (const issue of result.error.issues) {
    console.error(`  ${issue.path[0]?.toString()}: ${issue.message}`)
  }
  process.exit(1)
}

/** Checked settings, read once at startup. Use this instead of process.env everywhere else. */
export const env = result.data
