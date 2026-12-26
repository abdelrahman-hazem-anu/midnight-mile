// The night desk: a ribbed rail on the left, and on a phone a bar at the bottom within reach of a thumb.
import { useEffect, useState } from 'react';
import marks from '../admin/marks.js';
import { WORDS } from '../admin/ui.jsx';
import { Icon, icons } from '../common/bits.jsx';
import { Sheet } from '../core/dialog.jsx';
import { num } from '../core/format.js';
import { Link, useRoute } from '../core/router.jsx';

const Item = ({ n, current, ...rest }) => (
  <Link to={n.to} aria-current={n.key === current ? 'page' : undefined} {...rest}><Icon d={marks[n.key]} /><span className="slat-text">{n.label}</span>{n.badge > 0 && <b className="desk-badge" data-loud={n.key === 'orders' ? '' : undefined}>{num(n.badge)}<span className="a-sr">{n.key === 'orders' ? ' new' : ' low'}</span></b>}</Link>
);

export default function Shell({ me, nav, current, onLogout, children }) {
  const [more, setMore] = useState(false), { path } = useRoute();
  useEffect(() => { setMore(false); }, [path]);
  const thumb = nav.filter(n => ['home', 'orders', 'stock'].includes(n.key));
  const person = <div className="desk-me"><Link to="/admin/me" aria-current={current === 'me' ? 'page' : undefined}><b>{me.first_name} {me.last_name}</b><span>{WORDS[me.role]}</span></Link><Link to="/" className="desk-small"><Icon d={marks.shop} size={18} />See the shop</Link><button type="button" className="desk-small" onClick={onLogout}><Icon d={marks.out} size={18} />Sign out</button></div>;
  return (
    <div className="desk">
      <aside className="desk-rail">
        <Link to="/admin" className="desk-mark"><span className="mark-slats" aria-hidden="true"><i /><i /><i /></span>Midnight Mile</Link>
        <nav aria-label="Admin">{nav.map(n => <Item key={n.key} n={n} current={current} />)}</nav>
        {person}
      </aside>
      {children}
      <nav className="desk-thumb" aria-label="Admin">{thumb.map(n => <Item key={n.key} n={n} current={current} />)}<button type="button" onClick={() => setMore(true)} aria-haspopup="dialog" data-on={thumb.some(n => n.key === current) ? undefined : ''}><Icon d={marks.more} />More</button></nav>
      <Sheet open={more} onClose={() => setMore(false)} label="Every page" className="desk-more"><div className="desk-more-head"><h2>Night desk</h2><button type="button" className="a-close" onClick={() => setMore(false)} aria-label="Close"><Icon d={icons.close} /></button></div><nav aria-label="Every page">{nav.map(n => <Item key={n.key} n={n} current={current} onClick={() => setMore(false)} />)}</nav>{person}</Sheet>
    </div>
  );
}
