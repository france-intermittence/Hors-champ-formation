import { addDays, parisDate, type Period } from "@/lib/stats";

/**
 * Google Search Console, en lecture seule, via une autorisation OAuth.
 * Variables : GSC_CLIENT_ID, GSC_CLIENT_SECRET et GSC_REFRESH_TOKEN
 * (jamais dans le dépôt). Elles sont créées par scripts/gsc-connect.mjs.
 */

const API = "https://www.googleapis.com/webmasters/v3";
const DOMAIN = "horschamp-formation.fr";

export interface GscRow {
  keys?: string[];
  clicks: number;
  impressions: number;
  ctr: number;
  position: number;
}

export type GscReport =
  | { status: "not-configured" }
  | { status: "error"; message: string }
  | {
      status: "ok";
      property: string;
      start: string;
      end: string;
      totals: GscRow;
      /** Absent quand Google ne conserve pas assez d'historique pour comparer. */
      previous: GscRow | null;
      days: GscRow[];
      queries: GscRow[];
      pages: GscRow[];
      devices: GscRow[];
      countries: GscRow[];
    };

async function accessToken(clientId: string, clientSecret: string, refreshToken: string): Promise<string> {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    cache: "no-store",
    body: new URLSearchParams({
      grant_type: "refresh_token",
      client_id: clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
    }),
  });
  if (!res.ok) {
    throw new Error("Google a refusé l'autorisation. Relancez scripts/gsc-connect.mjs pour la renouveler.");
  }
  return (await res.json()).access_token;
}

async function call<T>(token: string, path: string, body?: object): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    const detail = (await res.json().catch(() => null))?.error?.message;
    throw new Error(`Search Console (${res.status}) : ${detail ?? "erreur inconnue"}`);
  }
  return res.json() as Promise<T>;
}

const EMPTY: GscRow = { clicks: 0, impressions: 0, ctr: 0, position: 0 };

export async function getSearchConsoleReport(period: Period): Promise<GscReport> {
  const { GSC_CLIENT_ID: id, GSC_CLIENT_SECRET: secret, GSC_REFRESH_TOKEN: refresh } = process.env;
  if (!id || !secret || !refresh) return { status: "not-configured" };

  try {
    const token = await accessToken(id, secret, refresh);
    const { siteEntry = [] } = await call<{ siteEntry?: { siteUrl: string }[] }>(token, "/sites");
    // Propriété « domaine » de préférence, sinon préfixe d'URL.
    const sites = siteEntry.map((s) => s.siteUrl).filter((url) => url.includes(DOMAIN));
    const property = sites.find((url) => url.startsWith("sc-domain:")) ?? sites[0];
    if (!property) {
      return {
        status: "error",
        message: `Le compte Google autorisé n'a accès à aucune propriété ${DOMAIN}.`,
      };
    }

    const query = async (startDate: string, endDate: string, dimensions: string[], rowLimit: number) => {
      const res = await call<{ rows?: GscRow[] }>(
        token,
        `/sites/${encodeURIComponent(property)}/searchAnalytics/query`,
        // « all » inclut les derniers jours, encore provisoires chez Google.
        { startDate, endDate, dimensions, rowLimit, dataState: "all" }
      );
      return res.rows ?? [];
    };

    // La période se termine au dernier jour disponible, sans aujourd'hui qui est incomplet.
    const yesterday = addDays(parisDate(), -1);
    const recent = await query(addDays(yesterday, -9), yesterday, ["date"], 20);
    const end = recent.at(-1)?.keys?.[0] ?? addDays(yesterday, -2);
    const start = addDays(end, 1 - period);

    const [totals, previous, days, queries, pages, devices, countries] = await Promise.all([
      query(start, end, [], 1),
      period < 365 ? query(addDays(start, -period), addDays(start, -1), [], 1) : null,
      query(start, end, ["date"], 500),
      query(start, end, ["query"], 1000),
      query(start, end, ["page"], 1000),
      query(start, end, ["device"], 5),
      query(start, end, ["country"], 250),
    ]);

    return {
      status: "ok",
      property,
      start,
      end,
      totals: totals[0] ?? EMPTY,
      previous: previous && (previous[0] ?? EMPTY),
      days,
      queries,
      pages,
      devices,
      countries,
    };
  } catch (error) {
    return { status: "error", message: error instanceof Error ? error.message : "Erreur inconnue." };
  }
}
