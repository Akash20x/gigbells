export const portfolioLoadingBackgrounds = {
  classic: 'rgba(250, 246, 240, 1)',
  midnight: '#050816',
  studio: '#ededf5',
  spark: '#f5f2e8',
  notebook: '#ffffff',
} as const;

export type PortfolioLoadingDesign = keyof typeof portfolioLoadingBackgrounds;

export function resolvePortfolioLoadingDesign(value: unknown): PortfolioLoadingDesign {
  return typeof value === 'string' && value in portfolioLoadingBackgrounds
    ? value as PortfolioLoadingDesign
    : 'classic';
}

export function portfolioLoadingBackground(value: unknown): string {
  return portfolioLoadingBackgrounds[resolvePortfolioLoadingDesign(value)];
}

export function portfolioDesignEndpoint(backendUrl: string | undefined, username: string): string | null {
  const baseUrl = backendUrl?.trim().replace(/\/$/, '');
  return baseUrl ? `${baseUrl}/api/profile/${encodeURIComponent(username)}/design` : null;
}

export function portfolioLoadingBootstrap(value: unknown): string {
  const design = resolvePortfolioLoadingDesign(value);
  return `<style id="portfolio-loading-theme">html,body,#root{background:${portfolioLoadingBackgrounds[design]};}</style><script>document.documentElement.dataset.portfolioDesign=${JSON.stringify(design)};</script>`;
}

export const publicPortfolioVercelFunctions = {
  'api/public-shell.ts': { includeFiles: 'dist/**' },
} as const;

export const publicPortfolioVercelRewrites = [
  { source: '/dashboard', destination: '/' },
  { source: '/dashboard/:path*', destination: '/' },
  { source: '/sign-in', destination: '/' },
  { source: '/signup', destination: '/' },
  { source: '/:username', destination: '/api/public-shell?username=:username' },
  { source: '/:username/:path*', destination: '/api/public-shell?username=:username' },
  { source: '/(.*)', destination: '/' },
] as const;
