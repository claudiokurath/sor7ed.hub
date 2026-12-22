export type PlanetResource = { flowId: string; slug: string; context: string };
const PLANET_ORIGINS = new Set(['https://www.sor7ed.com', 'https://www.planetsorted.com', 'https://planetsorted.com']);

/** A URL is not consent: an approval also needs the actual trusted opener window. */
export function planetResourceKey(item: PlanetResource, origin: string | null): string | null {
  if (!origin || !PLANET_ORIGINS.has(origin) || !/^[A-Za-z0-9_-]{16,100}$/.test(item.flowId)
    || !/^[a-z0-9-]{1,100}$/.test(item.slug) || !['article','tool'].includes(item.context)) return null;
  return JSON.stringify([origin,item.flowId,item.slug,item.context]);
}

export function isPlanetResourceApproval(event: { origin: string; source: unknown; data: unknown }, opener: unknown, item: PlanetResource, origin: string | null): boolean {
  if (!opener || event.source !== opener || event.origin !== origin || !planetResourceKey(item, origin)) return false;
  const value = event.data as Record<string, unknown> | null;
  return Boolean(value && typeof value === 'object' && value.source === 'sor7ed-planet-resource' && value.type === 'approve-resource'
    && value.flowId === item.flowId && value.slug === item.slug && value.context === item.context);
}
