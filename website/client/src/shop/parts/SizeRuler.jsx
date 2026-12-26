// A ruler with a shoe on it. Pull the line to your foot length and the shop answers with your size.
import { useMemo, useState } from 'react';
import { Icon, icons } from '../../common/bits.jsx';
import { plural } from '../../core/format.js';
import { useMedia } from '../../core/motion.js';
import { srcOf } from '../../core/pictures.js';
import { Link } from '../../core/router.jsx';
import { euSize } from '../find.js';

const MIN = 22.5, MAX = 29;
const kept = () => { try { const n = Number(localStorage.getItem('midnight-mile.foot')); if (n >= MIN && n <= MAX) return n; } catch { /* private window */ } return 26.5; };
export default function SizeRuler({ items, onPick }) {
  const [cm, setCm] = useState(kept), narrow = useMedia('(max-width: 700px)'), eu = euSize(cm);
  const from = narrow ? 10 : 0, to = narrow ? 30.5 : 31, at = v => (v - from) / (to - from) * 100;
  const ticks = useMemo(() => Array.from({ length: (to - from) * 10 + 1 }, (_, i) => i).filter(i => !narrow || i % 5 === 0), [from, to, narrow]);
  const fit = items?.filter(p => p.sizes.some(s => s.size === String(eu) && s.stock > 0)).length;
  const set = v => { setCm(v); try { localStorage.setItem('midnight-mile.foot', v); } catch { /* private window */ } };
  // The shoe in the picture runs from 7.1% to 92.9% of the picture's width: stretch that part over the ruler.
  const wide = (cm - 0) / (to - from) * 100 / .858;
  return (
    <div className="ruler">
      <div className="ruler-top" aria-hidden="true">
        <img src={srcOf('/pairs/kamikaze-ii-top.webp')} alt="" width="960" height="720" loading="lazy" style={{ width: wide + '%', left: `calc(${at(0)}% - ${wide * .071}%)` }} />
        <span className="ruler-line" style={{ left: at(cm) + '%' }}><b className="num">{cm.toFixed(1)} cm</b></span>
      </div>
      <div className="ruler-ticks" aria-hidden="true">{ticks.map(i => { const v = from + i / 10; return <i key={i} data-cm={i % 10 === 0 && v < to ? (narrow && (i % 50 || v > 29) ? '' : v) : undefined} data-first={i ? undefined : ''} data-half={i % 5 === 0 ? '' : undefined} data-on={v <= cm ? '' : undefined} style={{ left: at(v) + '%' }} />; })}</div>
      <input type="range" min={MIN} max={MAX} step=".5" value={cm} onChange={e => set(Number(e.target.value))} aria-label="Length of your foot" aria-valuetext={`${cm} centimetres, size ${eu}`} style={{ left: `calc(${at(MIN)}% - 26px)`, width: `calc(${at(MAX) - at(MIN)}% + 52px)` }} />
      <div className="ruler-answer" aria-live="polite">
        <div className="ruler-step" role="group" aria-label="Foot length"><button type="button" disabled={cm <= MIN} onClick={() => set(cm - .5)} aria-label="Half a centimetre shorter"><Icon d={icons.less} /></button><b className="num">{cm.toFixed(1)} cm</b><button type="button" disabled={cm >= MAX} onClick={() => set(cm + .5)} aria-label="Half a centimetre longer"><Icon d={icons.more} /></button></div>
        <p className="ruler-size"><span>EU</span> <b className="num">{eu}</b></p>
        {onPick ? <button type="button" className="btn btn-main" onClick={() => onPick(String(eu))}>Use size {eu}</button>
          : <><p>{fit === undefined ? 'Counting the pairs in your size.' : `${plural(fit, 'model')} in stock in your size right now.`}</p><Link className="btn btn-main" to={'/shoes?size=' + eu}>See shoes in {eu}</Link></>}
      </div>
    </div>
  );
}
