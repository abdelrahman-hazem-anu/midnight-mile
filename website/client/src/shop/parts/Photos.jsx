// The photos of one pair. One is large and stays still, the others wait in a row. Press the large one to see it close up.
import { useRef, useState } from 'react';
import { Icon, icons } from '../../common/bits.jsx';
import { clamp } from '../../core/motion.js';
import SlatPhoto from './SlatPhoto.jsx';

const NEAR = 2.2, SIDES = [['from the side', 'Side'], ['turned towards you', 'Front'], ['from behind', 'Heel'], ['from above', 'Top']];
const called = (photo, i) => SIDES.find(([words]) => photo.alt?.includes(words))?.[1] || `Photo ${i + 1}`;
export default function Photos({ photos }) {
  const [at, setAt] = useState(0), [near, setNear] = useState(false), box = useRef(null), spot = useRef([50, 50]), hold = useRef(null), moved = useRef(0);
  const i = Math.min(at, photos.length - 1), photo = photos[i], many = photos.length > 1;        // another colour opens at the same angle
  const go = n => { setNear(false); setAt(n); };
  const aim = (x, y) => { spot.current = [clamp(x, 0, 100), clamp(y, 0, 100)]; box.current.style.setProperty('--x', spot.current[0].toFixed(2) + '%'); box.current.style.setProperty('--y', spot.current[1].toFixed(2) + '%'); };
  const point = e => { const r = box.current.getBoundingClientRect(); aim((e.clientX - r.left) / r.width * 100, (e.clientY - r.top) / r.height * 100); };

  const down = e => { hold.current = { x: e.clientX, y: e.clientY, was: [...spot.current] }; moved.current = 0; if (near && e.pointerType !== 'mouse') e.currentTarget.setPointerCapture(e.pointerId); };
  const move = e => {
    if (near && e.pointerType === 'mouse') return point(e);
    const h = hold.current; if (!h) return; const x = e.clientX - h.x, y = e.clientY - h.y; moved.current = Math.max(moved.current, Math.hypot(x, y));
    if (near) { const r = box.current.getBoundingClientRect(); aim(h.was[0] - x / r.width / (NEAR - 1) * 100, h.was[1] - y / r.height / (NEAR - 1) * 100); }
  };
  // With a finger, a sideways swipe brings the next photo.
  const up = e => { const h = hold.current; hold.current = null; if (!h || near || !many || e.pointerType === 'mouse') return; const x = e.clientX - h.x; moved.current = Math.max(moved.current, Math.abs(x)); if (Math.abs(x) > 44) go((i + (x < 0 ? 1 : photos.length - 1)) % photos.length); };
  const press = e => { if (moved.current > 10) { moved.current = 0; return; } if (!near) e.detail ? point(e) : aim(50, 55); setNear(!near); };
  const key = e => {
    if (!near) return; if (e.key === 'Escape') { setNear(false); return; }
    const step = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, -12], ArrowDown: [0, 12] }[e.key]; if (step) { e.preventDefault(); aim(spot.current[0] + step[0], spot.current[1] + step[1]); }
  };
  if (!photo) return <div className="photos" />;
  return (
    <div className="photos">
      <button type="button" className="photos-big" data-near={near ? '' : undefined} aria-label={near ? 'Step back from the photo' : `Look closer. ${photo.alt}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => { hold.current = null; }} onPointerLeave={e => e.pointerType === 'mouse' && setNear(false)} onClick={press} onKeyDown={key}>
        <span className="photos-in" ref={box}><SlatPhoto file={photo.file} alt={photo.alt} near={near} carries /></span>
        <span className="photos-near"><Icon d={near ? icons.less : icons.more} /></span>
      </button>
      {many && <div className="photos-row" role="group" aria-label="Photos of this pair">{photos.map((p, n) => <button key={p.file} type="button" aria-pressed={n === i} onClick={() => go(n)}><img src={p.file} alt="" width="96" height="72" draggable="false" /><span>{called(p, n)}</span></button>)}</div>}
    </div>
  );
}
