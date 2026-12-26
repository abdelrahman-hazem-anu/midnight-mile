import { useState } from 'react';
import { Price, SaveButton } from '../../common/bits.jsx';
import { useMedia } from '../../core/motion.js';
import { Link } from '../../core/router.jsx';
import { preload } from '../../core/store.jsx';
import { carried, carry } from '../carry.js';
import { ours } from '../find.js';
import SlatPic from './SlatPic.jsx';

const turned = p => file => file === p.image ? p.imageHover : ours(file) ? file.replace('.webp', '-turn.webp') : null;

/** `big` is the tall favourite on the front page, `wide` spans two columns in the shop and lets the shoe speak. */
export default function Card({ product: p, big, wide, index = 0, eager }) {
  const [at, setAt] = useState(0), colour = p.colours[at] || p.colours[0], image = colour?.image || p.image, mouse = useMedia('(hover: hover)');
  const to = `/shoes/${p.slug}${at ? '?colour=' + encodeURIComponent(colour.name) : ''}`;
  return (
    <article className="card" data-big={big ? '' : undefined} data-wide={wide ? '' : undefined} style={{ '--i': index }}>
      <Link to={to} className="card-link" onPointerEnter={() => preload('/products/' + p.slug)} onClick={e => carry(p.slug, e.currentTarget.querySelector('.slat-front'))}>
        <span className="card-pic">{wide && <span className="card-say">{p.short}</span>}<SlatPic front={image} back={mouse ? turned(p)(image) : null} alt={p.imageAlt} slats={big ? 14 : 9} sizes={big ? '(max-width: 900px) 96vw, 48vw' : '(max-width: 640px) 48vw, (max-width: 900px) 46vw, 24vw'} eager={eager} carries={carried.from === 'card' && carried.slug === p.slug} /></span>
        <span className="card-text"><span className="card-name">{p.name}</span><span className="card-maker">{p.maker}{p.isNew && <span className="card-new"> New</span>}</span></span>
        {p.stock > 0 ? <Price price={p.price} was={p.was} /> : <span className="price quiet">Sold out</span>}
        {big && <span className="card-short">{p.short}</span>}
      </Link>
      <SaveButton product={p} />
      {p.colours.length > 1 && <div className="card-colours" role="group" aria-label={`Colours of ${p.name}`}>{p.colours.map((c, i) => <button key={c.name} type="button" aria-pressed={i === at} aria-label={c.name} title={c.name} onClick={() => setAt(i)}><i style={{ background: c.hex }} /></button>)}</div>}
    </article>
  );
}
