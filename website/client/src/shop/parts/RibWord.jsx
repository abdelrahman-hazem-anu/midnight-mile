// Big letters behind ribbed glass, made of ordinary text. The ribs go flat around the pointer.
import { useEffect, useRef } from 'react';
import { calm, ease, onFrame, useSeen } from '../../core/motion.js';

export default function RibWord({ text, ribs = 26, still }) {
  const box = useRef(null), at = useRef(null), [ref, seen] = useSeen();
  useEffect(() => {
    if (!seen || still || calm()) return;
    const els = [...box.current.children], now = els.map(() => 1);
    return onFrame((t, dt) => {
      const mid = at.current ?? (Math.sin(t * .35) * .5 + .5);
      els.forEach((el, i) => { const d = Math.abs((i + .5) / els.length - mid), want = Math.min(1, Math.max(0, (d - .07) / .12)); now[i] = ease(now[i], want, want < now[i] ? 10 : 3.4, dt); el.style.setProperty('--c', now[i].toFixed(3)); });
    });
  }, [seen, still]);
  return (
    <div ref={ref} className="rib-word" aria-hidden="true" onPointerMove={e => { const r = e.currentTarget.getBoundingClientRect(); at.current = (e.clientX - r.left) / r.width; }} onPointerLeave={() => { at.current = null; }}>
      <div ref={box} className="rib-word-in" style={{ '--n': ribs }}>{Array.from({ length: ribs }, (_, i) => <span key={i} style={{ '--i': i, '--c': still ? still[i % still.length] : 1 }}><b>{text}</b></span>)}</div>
    </div>
  );
}
