// Filtering happens in the browser: the whole shop is one small list, so every choice answers at once.
import { plain as nameOf } from '../core/pictures.js';
const FAMILIES = [
  ['Black', '#0f0e12', /black|graphite/i], ['White', '#f2f3f5', /white/i], ['Grey', '#8c919b', /grey|graphite/i], ['Brown', '#7a5e36', /brown|hemp|leopard/i],
  ['Pink', '#ff4fa3', /pink|magenta|hibiscus|coral/i], ['Red', '#d3202f', /red|maroon/i], ['Orange', '#f07a2a', /orange|coral/i], ['Yellow', '#f0cf3c', /yellow|volt|gold/i],
  ['Green', '#3e8e4a', /green|moss|olive|mint|teal/i], ['Blue', '#2b66d9', /blue|navy|aqua|teal|midnight/i], ['Purple', '#6a2fc4', /purple|violet/i],
];
export const families = items => FAMILIES.filter(([, , test]) => items.some(p => p.colours.some(c => test.test(c.name)))).map(([name, hex]) => ({ name, hex }));
const inFamily = (p, name) => { const f = FAMILIES.find(x => x[0] === name); return !!f && p.colours.some(c => f[2].test(c.name)); };
const plain = s => s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

const list = v => (v || '').split(',').filter(Boolean);
export const readFilters = query => ({ category: query.get('category') || '', q: query.get('q') || '', who: query.get('who') || '', colour: list(query.get('colour')), size: list(query.get('size')), sale: query.get('sale') === '1', sort: query.get('sort') || '' });
export const isFiltered = f => !!(f.q || f.who || f.colour.length || f.size.length || f.sale);

const TESTS = {
  category: (p, f) => !f.category || p.category === f.category,
  who: (p, f) => !f.who || p.audience === f.who || p.audience === 'unisex',
  colour: (p, f) => !f.colour.length || f.colour.some(c => inFamily(p, c)),
  size: (p, f) => !f.size.length || p.sizes.some(s => s.stock > 0 && f.size.includes(s.size)),
  sale: (p, f) => !f.sale || p.was > p.price,
  q: (p, f) => { if (!f.q) return true; const hay = plain([p.name, p.maker, p.categoryName, p.short, ...p.colours.map(c => c.name)].join(' ')); return plain(f.q).split(/\s+/).every(w => hay.includes(w)); },
};
/** `skip` leaves one filter out, to count what each of its choices would bring. */
export const passes = (p, f, skip) => Object.entries(TESTS).every(([k, test]) => k === skip || test(p, f));
const SORTS = { new: (a, b) => b.isNew - a.isNew || b.id - a.id, 'price-asc': (a, b) => a.price - b.price, 'price-desc': (a, b) => b.price - a.price, name: (a, b) => a.name.localeCompare(b.name) };
export const find = (items, f) => { const out = items.filter(p => passes(p, f)); return SORTS[f.sort] ? out.sort(SORTS[f.sort]) : out; };
export const countWith = (items, f, key, value) => items.filter(p => passes(p, f, key) && TESTS[key](p, { ...f, [key]: Array.isArray(f[key]) ? [value] : value })).length;

/** Foot length in cm to European size, the way shoe makers work it out. */
export const euSize = cm => Math.round((cm + 1.5) * 1.5);

// Our own studio photos come in two sizes, 960 and 1600 wide. Pictures an admin uploads have one.
export const ours = file => /^\/pairs\/.+\.webp$/.test(nameOf(file) || '');
export const largeOf = file => ours(file) ? file.replace('.webp', '-large.webp') : file;
/** What an <img> needs to pick the right size by itself. */
export const sized = (file, sizes) => ours(file) ? { src: file, srcSet: `${file} 960w, ${largeOf(file)} 1600w`, sizes } : { src: file };
