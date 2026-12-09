import { z } from "zod";

const serverSchema = z.object({
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  /** Alias for Supabase Dashboard secret key (sb_secret_...). */
  SUPABASE_SECRET_KEY: z.string().min(1).optional(),
});

const publicUrlSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z
    .string()
    .url({ message: "NEXT_PUBLIC_SUPABASE_URL must be a valid https URL" }),
  NEXT_PUBLIC_CUSTOMER_URL: z.string().url(),
  NEXT_PUBLIC_ADMIN_URL: z.string().url(),
});

function parseEnvValues<T extends z.ZodTypeAny>(
  schema: T,
  input: unknown,
  hintSuffix = "See .env.example.",
): z.infer<T> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const fields = parsed.error.flatten().fieldErrors;
    const hint = Object.entries(fields)
      .map(([key, errs]) => {
        const list = Array.isArray(errs) ? errs.join(", ") : String(errs ?? "");
        return `${key}: ${list}`;
      })
      .join("; ");
    throw new Error(
      `Invalid or missing environment variables. ${hint} ${hintSuffix}`,
    );
  }
  return parsed.data;
}

/**
 * Supabase publishable key (browser-safe). Prefer NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
 * falls back to legacy NEXT_PUBLIC_SUPABASE_ANON_KEY during migration.
 */
export function getSupabasePublishableKey(): string {
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim() ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();

  if (!key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Add it to .env.local (Supabase Dashboard → Project Settings → API → publishable key). Never put the service role key in NEXT_PUBLIC_*.",
    );
  }

  if (key.startsWith("placeholder")) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is still a placeholder. Replace it in .env.local with your project publishable key.",
    );
  }

  return key;
}

/**
 * Read each NEXT_PUBLIC_* directly so Next.js can inline them in client bundles.
 * Passing the whole `process.env` object into Zod leaves them undefined in the browser.
 */
const publicEnvInput = {
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_CUSTOMER_URL: process.env.NEXT_PUBLIC_CUSTOMER_URL,
  NEXT_PUBLIC_ADMIN_URL: process.env.NEXT_PUBLIC_ADMIN_URL,
};

const parsedUrls = parseEnvValues(
  publicUrlSchema,
  publicEnvInput,
  "Copy .env.example to `.env.local` and restart `npm run dev`.",
);

if (parsedUrls.NEXT_PUBLIC_SUPABASE_URL.includes("placeholder")) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL is still a placeholder. Set your project URL in .env.local.",
  );
}

/** Validated public configuration (safe for server and client bundles). */
export const publicEnv = {
  NEXT_PUBLIC_SUPABASE_URL: parsedUrls.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_CUSTOMER_URL: parsedUrls.NEXT_PUBLIC_CUSTOMER_URL,
  NEXT_PUBLIC_ADMIN_URL: parsedUrls.NEXT_PUBLIC_ADMIN_URL,
  supabasePublishableKey: getSupabasePublishableKey(),
};

export function getServerEnv() {
  return parseEnvValues(serverSchema, {
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    SUPABASE_SECRET_KEY: process.env.SUPABASE_SECRET_KEY,
  });
}
