import { useEffect, useRef, useState } from 'react';
import { money } from '../../core/format.js';
import { calm, hasGL, onFrame, useAwake, useCalm, useSeen } from '../../core/motion.js';
import { Link } from '../../core/router.jsx';

const STAY = 9; // seconds each shoe stays in the window

/** `shoes`: [{ slug, name, maker, price, scan, still, word }] */
export default function FrontWindow({ shoes, total }) {
  const canvas = useRef(null), wall = useRef(null), bar = useRef(null), clock = useRef(0);
  const [box, seen] = useSeen({ threshold: .12 }), awake = useAwake(), still = useCalm();
  const [at, setAt] = useState(0), [live, setLive] = useState(false), [held, setHeld] = useState(false), [ready, setReady] = useState(false);
  // The list is fetched again on every visit. The window is only built again when it holds other shoes.
  const shoe = shoes[at], wanted = useRef(0), shown = useRef(-1), key = shoes.map(s => s.scan || s.slug).join();

  // The 3D part is fetched after the page can already be read and used.
  useEffect(() => {
    if (calm() || !hasGL() || !shoes.length || !shoes.every(s => s.scan)) return;
    let gone = false, stage, watch;
    const lost = e => { e.preventDefault(); gone = true; setLive(false); setReady(false); };
    const start = async () => {
      try {
        const { RibWall } = await import('../fx/ribwall.js'); if (gone) return;
        const el = canvas.current; stage = wall.current = new RibWall(el); el.addEventListener('webglcontextlost', lost);
        watch = new ResizeObserver(([e]) => { const { width, height } = e.contentRect; if (width && height) stage.resize(width, height, devicePixelRatio); }); watch.observe(el);
        setReady(true);
      } catch (e) { console.warn('The 3D window is switched off:', e.message); }
    };
    const idle = window.requestIdleCallback ? requestIdleCallback(start, { timeout: 600 }) : setTimeout(start, 200);
    return () => { gone = true; window.cancelIdleCallback ? cancelIdleCallback(idle) : clearTimeout(idle); watch?.disconnect(); canvas.current?.removeEventListener('webglcontextlost', lost); stage?.dispose(); wall.current = null; };
  }, [key]); // eslint-disable-line

  useEffect(() => {
    const w = wall.current; if (!ready || !w) return;
    wanted.current = at; const back = shown.current > at && !(shown.current === shoes.length - 1 && at === 0);
    let later; w.show(shoes[at].scan, shoes[at].word, back).then(ok => {
      if (!ok) return; shown.current = at; setLive(true);
      const next = shoes[(at + 1) % shoes.length]; later = setTimeout(() => import('../fx/scan.js').then(m => m.loadScan(next.scan)).catch(() => {}), 900);
    }, () => { if (wanted.current === at) setLive(false); });
    return () => clearTimeout(later);
  }, [ready, at, key]); // eslint-disable-line

  // One clock: draws the glass and counts down to the next shoe.
  const on = live && seen && awake;
  useEffect(() => on ? onFrame((_, dt) => {
    wall.current?.frame(dt);
    if (held || wall.current?.pointer) return;
    clock.current += dt; bar.current?.style.setProperty('--q', Math.min(1, clock.current / STAY));
    if (clock.current > STAY) { clock.current = 0; setAt(i => (i + 1) % shoes.length); }
  }) : undefined, [on, held, shoes.length]);

  const move = e => { const w = wall.current; if (!w) return; const r = canvas.current.getBoundingClientRect(); w.pointer = { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height }; };
  const leave = () => { if (wall.current) wall.current.pointer = null; };
  const pick = i => { clock.current = 0; bar.current?.style.setProperty('--q', 0); setAt(i); };
  if (!shoe) return <section className="window" aria-busy="true"><div className="still" /></section>;
  return (
    <section ref={box} className="window" data-live={live ? '' : undefined} onPointerMove={move} onPointerDown={move} onPointerLeave={leave} onPointerUp={e => e.pointerType !== 'mouse' && setTimeout(leave, 900)} onPointerCancel={leave}>
      <div className="still"><img src={shoe.still} alt={`${shoe.name} by ${shoe.maker}, lit from behind in magenta`} width="960" height="720" fetchpriority="high" /></div>
      <canvas ref={canvas} aria-hidden="true" />
      <div className="window-foot">
      <div className="window-copy">
        <h1>Shoes for the midnight mile.</h1>
        <p className="lead">Running, court, street and trail pairs, boots and heels. Each one is photographed from four sides, so you know it before it arrives.</p>
        <div className="window-go"><Link className="btn btn-main" to="/shoes">See all {total} shoes</Link><Link className="btn" to="/size">Find my size</Link></div>
      </div>
      <div className="board">
        <Link to={'/shoes/' + shoe.slug} className="board-now"><b>{shoe.name}</b><span>{shoe.maker}, <span className="num">{money(shoe.price)}</span></span></Link>
        <div className="board-slats" ref={bar} role="group" aria-label="Shoe in the window">
          {shoes.map((s, i) => <button key={s.slug} aria-pressed={i === at} aria-label={s.name} title={s.name} onClick={() => pick(i)} />)}
          {!still && live && <button className="hold" onClick={() => setHeld(h => !h)} aria-label={held ? 'Let the shoes change by themselves' : 'Stop the shoes from changing'}>
            <svg viewBox="0 0 16 16" aria-hidden="true">{held ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h4v12H3zM9 2h4v12H9z" />}</svg></button>}
        </div>
      </div>
      </div>
    </section>
  );
}
