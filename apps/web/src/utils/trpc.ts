import { QueryCache, QueryClient } from "@tanstack/react-query";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { createTRPCOptionsProxy } from "@trpc/tanstack-react-query";
import type { AppRouter } from "../../../server/src/routers";
import { toast } from "sonner";

export const queryClient = new QueryClient({
	queryCache: new QueryCache({
		onError: (error) => {
			toast.error(error.message, {
				action: {
					label: "retry",
					onClick: () => {
						queryClient.invalidateQueries();
					},
				},
			});
		},
	}),
});

const baseServerUrl = process.env.NEXT_PUBLIC_SERVER_URL ?? 'http://localhost:3000';
if (!process.env.NEXT_PUBLIC_SERVER_URL) {
	// eslint-disable-next-line no-console
	console.warn('[trpc] NEXT_PUBLIC_SERVER_URL not set — defaulting to http://localhost:3000. If your API runs on a different port, set NEXT_PUBLIC_SERVER_URL in your dev environment.');
}

const trpcClient = createTRPCClient<AppRouter>({
	links: [
		httpBatchLink({
			url: `${baseServerUrl.replace(/\/$/, '')}/trpc`,
			fetch(url, options) {
				// Ensure signal is null when undefined to satisfy strict RequestInit typing
				const init = { ...options } as any;
				if (init.signal === undefined) init.signal = null;
				return fetch(url as any, {
					...init,
					credentials: "include",
				} as any);
			},
		}),
	],
});

export const trpc = createTRPCOptionsProxy<AppRouter>({
	client: trpcClient,
	queryClient,
});
