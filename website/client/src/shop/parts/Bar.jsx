import { useEffect, useRef, useState } from 'react';
import { Sheet } from '../../core/dialog.jsx';
import { Link, useRoute } from '../../core/router.jsx';
import { useStore } from '../../core/store.jsx';

const links = [['/shoes', 'Shoes'], ['/shoes?sort=new', 'New'], ['/size', 'Size finder'], ['/track', 'Track an order']];

export default function Bar() {
  const { bag, me, store } = useStore(), { path } = useRoute(), news = store ? store.settings.announcement : '\u00a0';
  const [away, setAway] = useState(false), [top, setTop] = useState(true), [menu, setMenu] = useState(false), [bump, setBump] = useState(false), before = useRef(bag.count);
  // Down the page the bar steps aside, back up it returns.
  useEffect(() => {
    let last = scrollY; const f = () => { const y = scrollY; setTop(y < 60); if (Math.abs(y - last) < 8) return; setAway(y > last && y > 260); last = y; };
    addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, []);
  useEffect(() => { setAway(false); setMenu(false); }, [path]);
  useEffect(() => { if (bag.count > before.current) { setBump(true); setAway(false); const t = setTimeout(() => setBump(false), 520); before.current = bag.count; return () => clearTimeout(t); } before.current = bag.count; }, [bag.count]);
  const account = me ? [me.role === 'customer' ? '/account' : '/admin', me.role === 'customer' ? 'Account' : 'Admin'] : ['/sign-in', 'Sign in'];
  return (
    <>
      <a className="skip" href="#main">Skip to the page</a>
      <header className="bar" data-away={away ? '' : undefined} data-top={top ? '' : undefined}>
        {news && <p className="notice">{news}</p>}
        <div className="notch">
          <Link to="/" className="mark"><span className="mark-slats" aria-hidden="true"><i /><i /><i /></span>Midnight Mile</Link>
          <nav className="bar-nav" aria-label="Main">{links.map(([to, text]) => <Link key={to} to={to}><span className="slat-text">{text}</span></Link>)}</nav>
          <div className="bar-tools">
            <Link to={account[0]} className="on-wide"><span className="slat-text">{account[1]}</span></Link>
            <button className="bag-btn" data-full={bag.count ? '' : undefined} data-bump={bump ? '' : undefined} onClick={() => bag.setOpen(true)} aria-label={`Bag, ${bag.count} ${bag.count === 1 ? 'item' : 'items'}`}>Bag <b>{bag.count}</b></button>
            <button className="menu-btn" onClick={() => setMenu(true)} aria-haspopup="dialog">Menu</button>
          </div>
        </div>
      </header>
      <Sheet open={menu} onClose={() => setMenu(false)} label="Menu" className="menu">
        <div className="menu-slats" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map(i => <i key={i} style={{ '--i': i }} />)}</div>
        <div className="menu-in">
          <div className="menu-top"><span className="mark">Midnight Mile</span><button className="btn-plain" onClick={() => setMenu(false)}>Close</button></div>
          <nav aria-label="Menu">{[['/', 'Home'], ...links].map(([to, text], i) => <Link key={to} to={to} style={{ '--i': i }} onClick={() => setMenu(false)}>{text}</Link>)}</nav>
          <div className="menu-foot" style={{ '--i': 6 }}><Link to={account[0]} onClick={() => setMenu(false)}>{account[1]}</Link><Link to="/about" onClick={() => setMenu(false)}>About and credits</Link></div>
        </div>
      </Sheet>
    </>
  );
}
