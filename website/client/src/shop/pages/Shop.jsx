import { useEffect, useMemo, useState } from 'react';
import { Icon, icons, Trouble } from '../../common/bits.jsx';
import { qs } from '../../core/api.js';
import { Sheet } from '../../core/dialog.jsx';
import { plural } from '../../core/format.js';
import { useMedia } from '../../core/motion.js';
import { Link, useRoute, useTitle } from '../../core/router.jsx';
import { useLoad, useStore } from '../../core/store.jsx';
import { countWith, families, find, isFiltered, readFilters } from '../find.js';
import Card from '../parts/Card.jsx';

const WHO = [['', 'Everyone'], ['women', 'Women'], ['men', 'Men']], SORTS = [['', 'Our order'], ['new', 'Newest'], ['price-asc', 'Price, low to high'], ['price-desc', 'Price, high to low'], ['name', 'Name']];
const flip = (list, v) => list.includes(v) ? list.filter(x => x !== v) : [...list, v];

function Filters({ items, f, set, sizes }) {
  const [q, setQ] = useState(f.q), colours = useMemo(() => families(items), [items]);
  useEffect(() => { setQ(f.q); }, [f.q]);
  useEffect(() => { if (q === f.q) return; const t = setTimeout(() => set({ q }), 220); return () => clearTimeout(t); }, [q, f]); // eslint-disable-line
  return (
    <div className="filters">
      <div className="field"><label htmlFor="shop-q">Search</label><input id="shop-q" type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Name, maker or colour" autoComplete="off" /></div>
      <fieldset><legend>Size, EU</legend><div className="size-ribs">{sizes.map(s => { const n = countWith(items, f, 'size', s), on = f.size.includes(s); return <button key={s} type="button" aria-pressed={on} disabled={!n && !on} aria-label={`Size ${s}, ${plural(n, 'model')}`} onClick={() => set({ size: flip(f.size, s) })}><span>{s}</span></button>; })}</div></fieldset>
      <fieldset><legend>Colour</legend><div className="colour-chips">{colours.map(c => { const n = countWith(items, f, 'colour', c.name), on = f.colour.includes(c.name); return <button key={c.name} type="button" aria-pressed={on} disabled={!n && !on} onClick={() => set({ colour: flip(f.colour, c.name) })}><i style={{ background: c.hex }} />{c.name}</button>; })}</div></fieldset>
      <fieldset><legend>For</legend><div className="who">{WHO.map(([id, name]) => <label key={id}><input type="radio" name="who" checked={f.who === id} onChange={() => set({ who: id })} /><span>{name}</span></label>)}</div></fieldset>
      <label className="tick"><input type="checkbox" checked={f.sale} onChange={() => set({ sale: !f.sale })} /><span>Only lower prices ({countWith(items, f, 'sale', true)})</span></label>
    </div>
  );
}

export default function Shop() {
  const { query, go } = useRoute(), { store } = useStore(), { data, error, reload } = useLoad('/products'), wide = useMedia('(min-width: 1000px)'), [sheet, setSheet] = useState(false);
  const f = useMemo(() => readFilters(query), [query]), all = data?.items || [], items = useMemo(() => find([...(data?.items || [])], f), [data, f]);
  const cat = store?.categories.find(c => c.slug === f.category), sizes = store?.sizes || [];
  const url = next => { const { category, q, who, colour, size, sale, sort } = { ...f, ...next }; return '/shoes' + qs({ category, q, who, colour, size, sale, sort }); };
  const set = next => go(url(next), { replace: true, keep: true }), clear = () => set({ q: '', who: '', colour: [], size: [], sale: false });
  useTitle(`${cat ? cat.name : 'All shoes'}, Midnight Mile`, cat ? cat.blurb : 'Every pair in the shop, with sizes in stock.');
  const used = f.colour.length + f.size.length + (f.who ? 1 : 0) + (f.sale ? 1 : 0) + (f.q ? 1 : 0), filters = <Filters items={all} f={f} set={set} sizes={sizes} />;
  return (
    <main id="main" className="page shop">
      <header className="shop-head"><h1>{cat ? cat.name : 'All shoes'}</h1><p className="lead">{cat ? cat.blurb : 'Pick your size first. Everything you see then is in stock for you.'}</p></header>
      <nav className="shop-cats" aria-label="Kinds of shoes">{[{ slug: '', name: 'All' }, ...(store?.categories || [])].map(c => <Link key={c.slug} to={url({ category: c.slug })} replace keep aria-current={c.slug === f.category ? 'page' : undefined}><span className="slat-text">{c.name}</span></Link>)}</nav>
      <div className="shop-body">
        {wide && <aside aria-label="Filters">{filters}</aside>}
        <div className="shop-list">
          <div className="shop-bar">
            <p aria-live="polite">{data ? plural(items.length, 'model') : 'Loading'}{isFiltered(f) && <button type="button" className="btn-plain" onClick={clear}>Clear filters</button>}</p>
            <div className="row">{!wide && <button type="button" className="btn btn-small" onClick={() => setSheet(true)}>Filter{used > 0 && ` (${used})`}</button>}
              <label className="sort"><span className="sr">Sort by</span><select value={f.sort} onChange={e => set({ sort: e.target.value })}>{SORTS.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label></div>
          </div>
          {error ? <Trouble error={error} retry={reload} /> : !data ? <div className="cards" aria-hidden="true">{Array.from({ length: 6 }, (_, i) => <div key={i} className="card card-wait" />)}</div>
            : items.length ? <div className="cards">{items.map((p, i) => <Card key={p.id} product={p} index={Math.min(i, 12)} eager={i < 3} wide={items.length > 7 && i % 10 === 0} />)}</div>
              : <div className="nothing"><p className="lead">No pair matches all of that. Try one filter less.</p><button type="button" className="btn btn-main" onClick={clear}>Clear filters</button></div>}
        </div>
      </div>
      {!wide && <Sheet open={sheet} onClose={() => setSheet(false)} label="Filters" className="bag filter-sheet"><div className="bag-in"><div className="bag-head"><h2>Filter</h2><button type="button" className="close" onClick={() => setSheet(false)} aria-label="Close the filters"><Icon d={icons.close} /></button></div><div className="bag-body">{filters}</div><div className="bag-foot"><button type="button" className="btn btn-main" onClick={() => setSheet(false)}>Show {plural(items.length, 'model')}</button></div></div></Sheet>}
    </main>
  );
}
