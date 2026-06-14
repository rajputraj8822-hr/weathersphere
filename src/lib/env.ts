import { z } from "zod";

/**
 * Type-safe environment variable schema.
 * Throws at build/boot time if any required variable is missing or malformed.
 */
const envSchema = z.object({
  // Server-only
  OPENWEATHERMAP_API_KEY: z.string().min(1, "OpenWeatherMap API key is required"),
  DATABASE_URL: z.string().url("DATABASE_URL must be a valid PostgreSQL connection URL"),
  BETTER_AUTH_SECRET: z.string().min(16, "BETTER_AUTH_SECRET must be at least 16 characters"),
  BETTER_AUTH_URL: z.string().url("BETTER_AUTH_URL must be a valid URL"),

  // Public (available client-side)
  NEXT_PUBLIC_APP_URL: z.string().url("NEXT_PUBLIC_APP_URL must be a valid URL"),

  // Optional — defaults injected
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});

export type Env = z.infer<typeof envSchema>;

function parseEnv(): Env {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    const formatted = result.error.issues
      .map((i) => `  • ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(
      `\n❌ Invalid environment variables:\n${formatted}\n\nCopy .env.local.example to .env.local and fill in all values.`
    );
  }
  return result.data;
}

// Singleton — only validated once per process
export const env = parseEnv();
