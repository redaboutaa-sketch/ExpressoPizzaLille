---
name: Neon HTTP driver write issue on Replit
description: drizzle-orm/neon-http is read-only in Replit's PostgreSQL; neon-serverless Pool (WebSocket) required for writes
---

## The Rule
Always use `drizzle-orm/neon-serverless` with `Pool` for the database connection. Never use `drizzle-orm/neon-http` with `neon()`.

**Why:** Replit's PostgreSQL (host: helium) only allows SELECT through the Neon HTTP driver. All UPDATE, INSERT, and DELETE operations silently succeed (no error) but don't persist. This affects boolean columns especially: `available`, `isAdmin`. Only reads work with the HTTP driver.

**How to apply:** `server/db.ts` must use:
```typescript
import { drizzle } from "drizzle-orm/neon-serverless";
import { Pool, neonConfig } from "@neondatabase/serverless";
import ws from "ws";
neonConfig.webSocketConstructor = ws;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
export const db = drizzle(pool, { schema });
```
The `ws` package is pre-installed. Same pattern in seed scripts.
