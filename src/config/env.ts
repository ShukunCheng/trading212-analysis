import { type Env, EnvSchema } from '../core/config/env.schema';

// Validate non-secret runtime config at the app boundary (throws on malformed
// VITE_* values). Secrets are never read here — they are BYOK / localStorage.
export const env: Env = EnvSchema.parse(import.meta.env);
