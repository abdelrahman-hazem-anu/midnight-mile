// One photo, whole and still. When another takes its place it changes slat by slat, like a turning advertising board.
import { useEffect, useRef, useState } from 'react';
import { largeOf } from '../find.js';

/** `carries` lets the photo fly to and from the next page. `near` asks for the large file. */
export default function SlatPhoto({ file, alt, slats = 12, carries, near, className = '' }) {
  const [{ now, was, said }, setShown] = useState({ now: file, was: null, said: alt }), [sharp, setSharp] = useState(''), pic = useRef(null), large = largeOf(now);
  // The next photo is fetched first, so the slats never open on an empty place.
  useEffect(() => {
    if (file === now) return; let on = true; const im = new Image();
    const change = () => { if (on) { on = false; setShown(old => ({ now: file, was: old.now, said: alt })); } }, late = setTimeout(change, 2500);
    im.src = file; im.decode().then(change, change); return () => { on = false; clearTimeout(late); };
  }, [file]); // eslint-disable-line
  // The small file is enough to begin with. Large or sharp screens get the large one as soon as it is here.
  useEffect(() => {
    if (large === now || sharp === now || !(near || pic.current.offsetWidth * devicePixelRatio > 1000)) return;
    let on = true; const im = new Image(); im.src = large; im.decode().then(() => on && setSharp(now), () => {}); return () => { on = false; };
  }, [now, near]); // eslint-disable-line
  return (
    <span className={'slat-photo ' + className} style={{ '--n': slats }}>
      {was && was !== now && <img key={'was ' + was} className="slat-out" src={was} alt="" aria-hidden="true" draggable="false" />}
      <img key={now} ref={pic} className={was && was !== now ? 'slat-in' : undefined} src={sharp === now ? large : now} alt={said} width="960" height="720" fetchpriority="high" draggable="false" onAnimationEnd={() => setShown(old => ({ ...old, was: null }))} data-carries={carries ? '' : undefined} style={carries ? { viewTransitionName: 'shoe' } : undefined} />
    </span>
  );
}
