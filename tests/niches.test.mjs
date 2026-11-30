import test from 'node:test';
import assert from 'node:assert/strict';
import { relatedNiches, allocateQuotas, expandRelatedParams, RELATED_LIMIT } from '../lib/niches.mjs';
import { loadAllConfig } from '../lib/store.mjs';

const cfg = {
  services: { items: [
    { id: 'a', name: 'A', idealCustomer: { niches: ['n1', 'n2'] } },
    { id: 'b', name: 'B', idealCustomer: { niches: [] } },
    { id: 'all', name: 'All', allNiches: true, idealCustomer: { niches: [] } },
    { id: 'off', name: 'Off', active: false, idealCustomer: { niches: ['n1'] } },
  ] },
  niches: { items: [
    { id: 'n1', name: 'One', priority: 2, potential: { score: 50 } },
    { id: 'n2', name: 'Two', priority: 4, potential: { score: 72 } },
    { id: 'n3', name: 'Three', priority: 3, potential: { score: 60 }, matchingServices: ['a'] },
    { id: 'n4', name: 'Four', priority: 1, potential: { score: 40 }, matchingServices: ['b'] },
    { id: 'n5', name: 'Five', priority: 5, potential: { score: 90 }, active: false, matchingServices: ['a'] },
  ] },
};

test('relatedNiches une idealCustomer y matchingServices, ordena por relevancia para el servicio e ignora inactivos', () => {
  const r = relatedNiches(cfg, 'a');
  assert.deepEqual(r.niches.map((n) => n.id), ['n3', 'n2', 'n1']);
  assert.equal(r.capped, false);
  assert.deepEqual(relatedNiches(cfg, 'b').niches.map((n) => n.id), ['n4']);
});

test('relatedNiches: servicio inexistente o inactivo no devuelve nichos', () => {
  assert.equal(relatedNiches(cfg, 'nope').service, null);
  assert.equal(relatedNiches(cfg, 'off').niches.length, 0);
});

test('relatedNiches: allNiches toma los de mayor potencial y recorta al límite', () => {
  const r = relatedNiches(cfg, 'all', { limit: 2 });
  assert.deepEqual(r.niches.map((n) => n.id), ['n2', 'n3']);
  assert.equal(r.total, 4);
  assert.equal(r.capped, true);
});

test('allocateQuotas: suma exacta, mínimo 1 por nicho y más cuota a mayor relevancia', () => {
  const niches = relatedNiches(cfg, 'a').niches;
  const q = allocateQuotas(niches, 10);
  assert.equal(Object.values(q).reduce((a, b) => a + b, 0), 10);
  assert.ok(Object.values(q).every((v) => v >= 1));
  assert.ok(q.n3 >= q.n1);
});

test('allocateQuotas: con menos leads que nichos solo los mejores reciben 1', () => {
  const niches = relatedNiches(cfg, 'a').niches;
  assert.deepEqual(allocateQuotas(niches, 2), { n3: 1, n2: 1, n1: 0 });
});

test('expandRelatedParams convierte el ámbito en nichos y cuotas, y respeta el resto de parámetros', () => {
  const p = expandRelatedParams({ nicheScope: 'related', serviceFocus: 'a', niche: 'n1', states: ['TX'], count: 7 }, cfg);
  assert.deepEqual(p.niches, ['n3', 'n2', 'n1']);
  assert.equal(Object.values(p.nicheQuotas).reduce((a, b) => a + b, 0), 7);
  assert.equal(p.niche, undefined);
  assert.deepEqual(p.states, ['TX']);
});

test('expandRelatedParams: sin ámbito no toca nada; sin servicio falla con mensaje claro', () => {
  const same = { niche: 'n1', count: 5 };
  assert.equal(expandRelatedParams(same, cfg), same);
  assert.throws(() => expandRelatedParams({ nicheScope: 'related', count: 5 }, cfg), /Elige un producto/);
});

test('catálogo real: todo servicio activo tiene nichos relacionados y las cuotas suman el total pedido', () => {
  const real = loadAllConfig();
  for (const s of real.services.items.filter((x) => x.active !== false)) {
    const r = relatedNiches(real, s.id);
    assert.ok(r.niches.length > 0, `${s.id} no tiene nichos relacionados`);
    assert.ok(r.niches.length <= RELATED_LIMIT);
    assert.equal(Object.values(allocateQuotas(r.niches, 20)).reduce((a, b) => a + b, 0), 20);
  }
});
