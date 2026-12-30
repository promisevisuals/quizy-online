import { createFileRoute } from "@tanstack/react-router";
import { GamesOnly } from "@/components/school/GamesOnly";

/**
 * Games-only page for partner apps (opened inside their app in an iframe or WebView).
 * No lessons, no sign-in, no tickets, no ads, no links out. See GamesOnly for the message API.
 */
export const Route = createFileRoute("/play")({ component: GamesOnly });
