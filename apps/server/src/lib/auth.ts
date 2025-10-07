import { betterAuth, type BetterAuthOptions } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../db";
import * as authSchema from "../db/schema/auth";

export const auth = betterAuth<BetterAuthOptions>({
	database: drizzleAdapter(db, {
		provider: "pg",
		schema: authSchema,
	}),
	secret: process.env.BETTER_AUTH_SECRET || "",
	baseURL: process.env.BETTER_AUTH_URL || "",
	trustedOrigins: [process.env.CORS_ORIGIN || ""],
	emailAndPassword: {
		enabled: true,
		requireEmailVerification: true,
	},
	socialProviders: {
		// Add social providers if needed
	},
	session: {
		expiresIn: 60 * 60 * 24, // 24 hours
		updateAge: 60 * 60, // Update session every hour
	},
	user: {
		additionalFields: {
			role: {
				type: "string",
				defaultValue: "user",
			},
			organizationId: {
				type: "string",
				required: false,
			},
		},
	},
	advanced: {
		defaultCookieAttributes: {
			sameSite: "none",
			secure: process.env.NODE_ENV === "production",
			httpOnly: true,
		},
		crossSubDomainCookies: {
			enabled: false,
		},
	},
	rateLimit: {
		window: 60, // 1 minute window
		max: 100, // max 100 requests per window
	},
});
