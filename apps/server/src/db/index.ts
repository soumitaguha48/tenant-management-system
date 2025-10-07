import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import ws from "ws";
import * as authSchema from "./schema/auth";
import * as tenantSchema from "./schema/tenant";
import * as orgSchema from "./schema/organizations";
import * as apiKeySchema from "./schema/api-keys";
import * as ndaSchema from "./schema/nda";
import * as ndaAcceptanceSchema from "./schema/nda-acceptance";
import * as auditSchema from "./schema/audit";

neonConfig.webSocketConstructor = ws;

// To work in edge environments (Cloudflare Workers, Vercel Edge, etc.), enable querying over fetch
// neonConfig.poolQueryViaFetch = true

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

const sql = neon(process.env.DATABASE_URL);
export const db = drizzle(sql, {
  schema: { ...authSchema, ...tenantSchema, ...orgSchema, ...apiKeySchema, ...ndaSchema, ...ndaAcceptanceSchema, ...auditSchema },
});

// Export schemas for use in other files
export { authSchema, tenantSchema };
