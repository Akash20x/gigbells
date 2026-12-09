import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { IncomingMessage, ServerResponse } from "node:http";
import {
  portfolioDesignEndpoint,
  portfolioLoadingBootstrap,
  resolvePortfolioLoadingDesign,
} from "../config/publicPortfolioLoading.js";

const templatePath = join(process.cwd(), "dist", "index.html");

async function getDesign(username: string) {
  const endpoint = portfolioDesignEndpoint(
    process.env.PORTAL_BACKEND_API_URL,
    username,
  );
  if (!endpoint) return resolvePortfolioLoadingDesign(undefined);

  try {
    const response = await fetch(endpoint);
    if (!response.ok) return resolvePortfolioLoadingDesign(undefined);
    const data = (await response.json()) as { activeDesign?: unknown };
    return resolvePortfolioLoadingDesign(data.activeDesign);
  } catch {
    return resolvePortfolioLoadingDesign(undefined);
  }
}

export default async function publicShell(
  req: IncomingMessage,
  res: ServerResponse,
) {
  const requestUrl = new URL(req.url ?? "/", "https://gigbells.local");
  const username = requestUrl.searchParams.get("username") ?? "";
  const design = await getDesign(username);
  const html = readFileSync(templatePath, "utf8").replace(
    "</head>",
    `${portfolioLoadingBootstrap(design)}</head>`,
  );

  res.statusCode = 200;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader("Cache-Control", "private, no-store");
  res.end(html);
}
