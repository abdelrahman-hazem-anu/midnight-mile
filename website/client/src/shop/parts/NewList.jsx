// The newest pairs as a list of names. One photo stands beside it and shows the pair you point at.
import { useState } from 'react';
import { Price } from '../../common/bits.jsx';
import { useMedia } from '../../core/motion.js';
import { Link } from '../../core/router.jsx';
import { preload } from '../../core/store.jsx';
import { carry } from '../carry.js';
import SlatPhoto from './SlatPhoto.jsx';

export default function NewList({ items }) {
  const wide = useMedia('(min-width: 900px)'), [at, setAt] = useState(0), shown = items[at] || items[0];
  return (
    <div className="new-box">
      <ol className="new-list">
        {items.map((p, i) => (
          <li key={p.id} data-on={wide && p === shown ? '' : undefined} onPointerEnter={e => { if (e.pointerType === 'mouse') setAt(i); preload('/products/' + p.slug); }}>
            <Link to={'/shoes/' + p.slug} onFocus={() => setAt(i)} onClick={e => carry(p.slug, e.currentTarget.querySelector('img'), 'list')}><span className="new-name">{p.name}</span><span className="new-maker">{p.maker}</span><Price price={p.price} was={p.was} />{!wide && <img src={p.image} alt="" width="960" height="720" loading="lazy" />}</Link>
          </li>
        ))}
      </ol>
      {wide && <div className="new-pic" aria-hidden="true"><SlatPhoto file={shown.imageHover || shown.image} alt="" /></div>}
    </div>
  );
}
