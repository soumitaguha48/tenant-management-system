import { createAuthClient } from "better-auth/react";

const _base = process.env.NEXT_PUBLIC_SERVER_URL;
if (!_base) {
	// Helpful runtime hint during local development when env var is not set
	// so client-side requests don't accidentally go to the web server.
	// This mirrors the trpc client fallback used elsewhere in the app.
	// eslint-disable-next-line no-console
	console.warn(
		"NEXT_PUBLIC_SERVER_URL is not set — defaulting auth client baseURL to http://localhost:3000"
	);
}
const base = (_base?.replace(/\/$/, "") as string) ?? "http://localhost:3000";

export const authClient = createAuthClient({
	baseURL: base,
});
