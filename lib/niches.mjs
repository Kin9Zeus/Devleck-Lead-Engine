// Nichos relacionados con un producto/servicio y reparto de una búsqueda entre ellos.
// Lo usan el servidor (para lanzar la búsqueda), el CLI y los tests; no depende de la interfaz.

/** Máximo de nichos por búsqueda: más de eso diluye la cuota por nicho y alarga demasiado la ejecución. */
export const RELATED_LIMIT = 12;

const potentialOf = (n) => n.potential?.score ?? (n.priority || 1) * 15;

/**
 * Qué tan relevante es un nicho PARA ESE servicio: su potencial general, rebajado según la posición del servicio en la
 * lista `matchingServices` del nicho (el primero es el de mejor encaje) y más aún si solo aparece en el perfil del servicio.
 * Así una búsqueda del producto prioriza a quienes realmente lo necesitan y no solo a los nichos más grandes.
 */
const POSITION_FACTOR = [1, 0.85, 0.7, 0.55];
function relevanceOf(niche, service) {
  const base = potentialOf(niche);
  if (service.allNiches) return base;
  const pos = (niche.matchingServices || []).indexOf(service.id);
  return base * (pos < 0 ? 0.7 : POSITION_FACTOR[Math.min(pos, POSITION_FACTOR.length - 1)]);
}

/**
 * Nichos activos donde encaja un servicio: los que él declara en `idealCustomer.niches` y los que lo listan en
 * `matchingServices`. Un servicio con `allNiches: true` aplica a todos, así que se toman los de mayor potencial.
 * Devuelve ordenados de mayor a menor relevancia para el servicio (`relevance`) y recortados a `limit`.
 */
export function relatedNiches(config, serviceId, { limit = RELATED_LIMIT } = {}) {
  const service = (config.services?.items || []).find((x) => x.id === serviceId && x.active !== false) || null;
  if (!service) return { service: null, niches: [], total: 0, capped: false };
  const active = (config.niches?.items || []).filter((n) => n.active !== false);
  const ideal = new Set(service.idealCustomer?.niches || []);
  const related = service.allNiches ? active : active.filter((n) => ideal.has(n.id) || (n.matchingServices || []).includes(serviceId));
  const sorted = related.map((n) => ({ ...n, relevance: Math.round(relevanceOf(n, service) * 10) / 10 }))
    .sort((a, b) => b.relevance - a.relevance || String(a.name).localeCompare(String(b.name)));
  return { service, niches: sorted.slice(0, limit), total: sorted.length, capped: sorted.length > limit };
}

/**
 * Reparte `count` leads entre los nichos: todos reciben al menos 1 y el resto se reparte en proporción a su relevancia
 * (método del mayor resto, así la suma siempre da exactamente `count`). Si hay menos leads que nichos, solo los de
 * mayor relevancia reciben 1. Devuelve { nicheId: cuota }.
 */
export function allocateQuotas(niches, count) {
  const total = Math.max(1, Math.floor(Number(count) || 1));
  const list = [...niches];
  const quotas = Object.fromEntries(list.map((n) => [n.id, 0]));
  if (!list.length) return quotas;
  if (total <= list.length) {
    for (const n of list.slice(0, total)) quotas[n.id] = 1;
    return quotas;
  }
  for (const n of list) quotas[n.id] = 1;
  const extra = total - list.length;
  const w = (n) => n.relevance ?? potentialOf(n);
  const weight = list.reduce((a, n) => a + w(n), 0) || list.length;
  const shares = list.map((n) => {
    const exact = (extra * (w(n) || 1)) / weight;
    return { id: n.id, whole: Math.floor(exact), rest: exact - Math.floor(exact) };
  });
  for (const s of shares) quotas[s.id] += s.whole;
  let left = extra - shares.reduce((a, s) => a + s.whole, 0);
  for (const s of [...shares].sort((a, b) => b.rest - a.rest)) {
    if (left <= 0) break;
    quotas[s.id] += 1;
    left -= 1;
  }
  return quotas;
}

/**
 * Convierte `nicheScope: 'related'` en la lista concreta de nichos y sus cuotas. Es lo que recibe el prompt.
 * Lanza Error con un mensaje para el usuario si falta el servicio o no tiene nichos relacionados.
 */
export function expandRelatedParams(params, config) {
  if (params?.nicheScope !== 'related') return params;
  const { service, niches } = relatedNiches(config, params.serviceFocus);
  if (!service) throw new Error('Elige un producto o servicio para buscar en todos sus nichos relacionados.');
  if (!niches.length) throw new Error('Este producto no tiene nichos relacionados activos.');
  const count = Math.max(1, Math.min(60, Math.floor(Number(params.count) || 10)));
  const { niche, customNiche, ...rest } = params; // eslint-disable-line no-unused-vars
  return { ...rest, count, nicheScope: 'related', niches: niches.map((n) => n.id), nicheQuotas: allocateQuotas(niches, count) };
}
