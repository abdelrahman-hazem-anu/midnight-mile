// Six doors, one always open. Each door lies on top of the one before it, so only sideways movement is needed.
import { useState } from 'react';
import { plural } from '../../core/format.js';
import { Link } from '../../core/router.jsx';

export default function Doors({ categories, pictures }) {
  const [open, setOpen] = useState(0);
  return (
    <ul className="doors" style={{ '--n': categories.length }}>
      {categories.map((c, i) => (
        <li key={c.slug} className="door" data-open={i === open ? '' : undefined} style={{ '--i': i, '--after': i > open ? 1 : 0 }} onPointerEnter={e => e.pointerType === 'mouse' && setOpen(i)}>
          <Link to={'/shoes?category=' + c.slug} onFocus={() => setOpen(i)}>
            <span className="door-name">{c.name}</span>
            {pictures[c.slug] && <img src={pictures[c.slug]} alt="" width="960" height="720" loading="lazy" />}
            <span className="door-more"><span className="door-blurb">{c.blurb}</span><span className="num">{plural(c.count, 'pair')}</span></span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
