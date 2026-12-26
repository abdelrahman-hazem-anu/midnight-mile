import { useEffect, useMemo, useRef, useState } from 'react';
import { Icon, icons, Price, SaveButton, Trouble } from '../../common/bits.jsx';
import ExtraPicker, { askForWords, chosen, missing } from '../../common/Extras.jsx';
import { Sheet } from '../../core/dialog.jsx';
import { money } from '../../core/format.js';
import { calm, useSeen } from '../../core/motion.js';
import { Link, useRoute, useTitle } from '../../core/router.jsx';
import { useLoad, useStore } from '../../core/store.jsx';
import Card from '../parts/Card.jsx';
import Photos from '../parts/Photos.jsx';
import SizeRuler from '../parts/SizeRuler.jsx';
import NotFound from './NotFound.jsx';

const MADE = { run: 'road', court: 'court', street: 'street', trail: 'trail', boots: 'weather' };
const SIZE = 'midnight-mile.size', known = () => { try { return localStorage.getItem(SIZE) || ''; } catch { return ''; } };
// How much of a side photo the shoe fills, across and up. Every pair was photographed as large as fits, so its measurements tell.
const share = ([long, , high]) => { const up = high + .55, w = Math.min(.855, .60 * long / up); return [w, w * up / long / .75].map(n => n.toFixed(4)); };
export default function Shoe({ slug }) {
  const { query, go } = useRoute(), { bag, store, me } = useStore(), { data, error, reload } = useLoad('/products/' + slug), list = useLoad('/products');
  // The list already knows the name, price and picture, so the page has something to show before the details arrive.
  const p = data?.product || list.data?.items.find(x => x.slug === slug), full = !!data;
  const [size, setSize] = useState(known), [extras, setExtras] = useState({}), [ask, setAsk] = useState(''), [noWords, setNoWords] = useState(''), [ruler, setRuler] = useState(false), sizes = useRef(null), [buy, buySeen] = useSeen({ margin: '-60px 0px 0px 0px' });
  const colour = p && (p.colours.find(c => c.name === query.get('colour')) || p.colours[0]);
  const variants = useMemo(() => (data?.product.variants || []).filter(v => v.colour === colour?.name), [data, colour?.name]), variant = variants.find(v => v.size === size && v.stock > 0);
  const photos = useMemo(() => { const own = (data?.product.images || []).filter(i => !i.colour || i.colour === colour?.name); return own.length ? own : p ? [{ file: colour?.image || p.image, alt: p.imageAlt }] : []; }, [data, colour?.name, p?.id]); // eslint-disable-line
  useTitle(p && `${p.name} by ${p.maker}, Midnight Mile`, p?.short);
  useEffect(() => { setExtras({}); setAsk(''); setNoWords(''); }, [slug]);
  if (error?.status === 404) return <NotFound what="That pair is not in the shop." />;
  if (error && !p) return <main id="main" className="page"><Trouble error={error} retry={reload} /></main>;
  if (!p) return <main id="main" className="shoe" aria-busy="true"><div className="shoe-top"><div className="photos" /><div className="shoe-buy" /></div></main>;

  const picked = chosen(p.extras || [], extras), total = p.price + picked.reduce((n, e) => n + e.price, 0);
  const pick = s => { setSize(s); setAsk(''); try { localStorage.setItem(SIZE, s); } catch { /* private window */ } };
  const add = () => {
    if (!variant) { setAsk(size && variants.some(v => v.size === size) ? `Size ${size} is sold out in this colour. Pick another one.` : 'Pick your size first.'); sizes.current?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); sizes.current?.querySelector('button:not([disabled])')?.focus({ preventScroll: true }); return; }
    const gap = missing(p.extras, extras); setNoWords(gap); if (gap) { askForWords(); return; }
    bag.add({ variantId: variant.id, qty: 1, extras: picked, slug: p.slug, name: p.name, image: colour.image || p.image, colour: colour.name, size: variant.size, price: p.price, was: p.was }); setAsk(''); bag.setOpen(true);
  };
  const team = me && me.role !== 'customer', sold = full && !variants.some(v => v.stock > 0), scan = p.model?.scan, fill = scan && share(scan);
  const label = sold ? 'Sold out in this colour' : variant ? `Add to bag, ${money(total)}` : 'Add to bag';
  return (
    <main id="main" className="shoe">
      <div className="shoe-top">
        <Photos key={slug} photos={photos} />
        <div className="shoe-buy">
          <div className="shoe-title"><p className="shoe-maker">{p.maker}</p><h1>{p.name}</h1><Price price={p.price} was={p.was} /><p className="lead">{p.short}</p></div>
          {p.colours.length > 1 && <div className="shoe-colours" role="group" aria-label="Colour">{p.colours.map(c => <button key={c.name} type="button" aria-pressed={c.name === colour.name} onClick={() => go(`/shoes/${slug}?colour=${encodeURIComponent(c.name)}`, { replace: true, keep: true })}><img src={c.image} alt="" width="96" height="72" /><span>{c.name}</span></button>)}</div>}
          <fieldset className="shoe-sizes" ref={sizes}><legend>Your size, EU</legend>
            <div className="size-ribs big">{(full ? variants : p.sizes).map(v => <button key={v.size} type="button" aria-pressed={v.size === size && v.stock > 0} disabled={full && !v.stock} aria-label={`Size ${v.size}${full && !v.stock ? ', sold out' : ''}`} onClick={() => pick(v.size)}><span>{v.size}</span></button>)}</div>
            <div className="shoe-size-note"><p role="status">{ask ? <span className="field-error">{ask}</span> : variant && variant.stock <= 3 ? `Only ${variant.stock} left in ${variant.size}.` : variant ? `Size ${variant.size} is in stock.` : ''}</p><button type="button" className="btn-plain" onClick={() => setRuler(true)}>Which size am I?</button></div>
          </fieldset>
          {full && <ExtraPicker wrong={noWords} extras={p.extras} value={extras} onChange={v => { setExtras(v); setNoWords(''); }} title="" />}
          <div className="shoe-go" ref={buy}>{team ? <p className="quiet">You are signed in as part of the team, so the bag is switched off.</p> : <button type="button" className="btn btn-main" disabled={!full || sold} onClick={add}>{label}</button>}<SaveButton product={p} withText /></div>
          {store && <p className="quiet shoe-delivery">{store.settings.freeDeliveryFrom && p.price >= store.settings.freeDeliveryFrom ? 'Delivery is free for this pair.' : `Delivery is ${money(store.settings.deliveryFee)} to any city in Egypt.`}</p>}
        </div>
      </div>
      {full && <section className="shoe-facts">
        <div className="shoe-words"><h2>{MADE[p.category] ? `Made for the ${MADE[p.category]}` : 'About this pair'}</h2><p>{p.description}</p></div>
        {scan && <figure className="measure"><div className="measure-pic" style={{ '--w': fill[0], '--h': fill[1] }}><img src={photos[0]?.file} alt="" width="960" height="720" loading="lazy" /><span className="measure-long"><b className="num">{scan[0]} cm</b></span><span className="measure-high"><b className="num">{scan[2]} cm</b></span></div><figcaption>Measured on the pair in the photo. Yours changes a little with the size.</figcaption></figure>}
        <dl className="specs">{p.specs.map(s => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}</dl>
      </section>}
      {!!data?.related.length && <section className="shoe-more"><div className="head-row"><h2>Others for the same trip</h2><Link className="link" to={'/shoes?category=' + p.category}>All {p.categoryName.toLowerCase()}</Link></div><div className="cards four">{data.related.map(r => <Card key={r.id} product={r} />)}</div></section>}
      {!team && full && !sold && <div className="buy-bar" data-on={buySeen ? undefined : ''} inert={buySeen ? '' : undefined}><span><b>{p.name}</b><span className="num">{variant ? `Size ${variant.size}, ` : ''}{money(total)}</span></span><button type="button" className="btn btn-main btn-small" onClick={add}>{variant ? 'Add to bag' : 'Pick a size'}</button></div>}
      <Sheet open={ruler} onClose={() => setRuler(false)} label="Which size am I?" className="low-sheet"><div className="low-in"><div className="bag-head"><h2>Which size am I?</h2><button type="button" className="close" onClick={() => setRuler(false)} aria-label="Close"><Icon d={icons.close} /></button></div><p className="quiet">Stand on paper, mark your heel and your longest toe, and measure between the marks.</p><SizeRuler onPick={s => { pick(s); setRuler(false); }} /></div></Sheet>
    </main>
  );
}
