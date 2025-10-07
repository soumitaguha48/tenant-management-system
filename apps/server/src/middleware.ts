import { NextResponse, type NextRequest } from "next/server";
import { rateLimit } from "./lib/middleware/rate-limit";
import { logAuditEvent } from "./lib/middleware/audit-middleware";

export async function middleware(req: NextRequest) {
	const res = NextResponse.next();

	// CORS and security headers
	res.headers.append("Access-Control-Allow-Credentials", "true");
	res.headers.append("Access-Control-Allow-Origin", process.env.CORS_ORIGIN || "");
	res.headers.append("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
	res.headers.append("Access-Control-Allow-Headers", "Content-Type, Authorization");
	res.headers.append("X-Frame-Options", "DENY");
	res.headers.append("X-Content-Type-Options", "nosniff");
	res.headers.append("Referrer-Policy", "no-referrer");
	res.headers.append("Content-Security-Policy", "default-src 'self'");

	// Quick rate limiting by IP
		const ip = req.headers.get('x-forwarded-for') || req.headers.get('x-real-ip') || 'unknown';
	const rl = rateLimit(ip as string);
	if (!rl.ok) {
		// Log audit event for blocked request
		await logAuditEvent({ action: 'rate_limit_block', details: { ip, retryAfter: rl.retryAfter }, ipAddress: ip as string });
		return new NextResponse('Too many requests', { status: 429 });
	}

	return res;
}

export const config = {
	matcher: "/:path*",
};
