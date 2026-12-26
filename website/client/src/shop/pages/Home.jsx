import { useMemo } from 'react';
import { Trouble } from '../../common/bits.jsx';
import { srcOf } from '../../core/pictures.js';
import { Link, useTitle } from '../../core/router.jsx';
import { useLoad, useStore } from '../../core/store.jsx';
import Card from '../parts/Card.jsx';
import Doors from '../parts/Doors.jsx';
import FrontWindow from '../parts/FrontWindow.jsx';
import NewList from '../parts/NewList.jsx';
import SizeRuler from '../parts/SizeRuler.jsx';

// Which shoes stand in the front window in 3D, and the word on the wall behind each. The first five that are for sale are used. Every one has
// a scan in /scans, and in /window a picture in the same magenta light, which is there until the scan has loaded.
const WINDOW = [['ziglite-rush', 'ZIGLITE'], ['js-wings-2', 'WINGS'], ['crazy-8', 'CRAZY 8'], ['top-ten-hi', 'TOP TEN'], ['superstar-clr', 'SUPERSTAR'], ['ghost-6', 'GHOST 6'], ['kamikaze-ii', 'KAMIKAZE'], ['cascadia-8', 'CASCADIA']], SHOWN = 5;
const DOORS = { run: 'ghost-6', court: 'kamikaze-ii', street: 'js-wings-2', trail: 'cascadia-8', boots: 'newmarket-boot', heels: 'chelsea-block-heel' };

export default function Home() {
  const { store } = useStore(), { data, error, reload } = useLoad('/products');
  useTitle('Midnight Mile: shoes for after dark', 'Running, court, street and trail shoes, boots and heels. Every pair photographed from four sides and delivered across Egypt.');
  const items = data?.items, by = useMemo(() => new Map((items || []).map(p => [p.slug, p])), [items]);
  const shoes = useMemo(() => {
    const own = WINDOW.filter(([slug]) => by.has(slug)), known = own.length > 0, list = known ? own : (items || []).map(p => [p.slug, p.name.toUpperCase()]);
    return list.slice(0, SHOWN).map(([slug, word]) => { const p = by.get(slug); return { slug, word, name: p.name, maker: p.maker, price: p.price, scan: known ? srcOf(`/scans/${slug}.glb`) : null, still: known ? srcOf(`/window/${slug}.webp`) : p.imageHover || p.image }; });
  }, [by, items]);
  // The window has its own list. Anything the admin marks as featured goes to the favourites below.
  const loved = useMemo(() => { const f = (items || []).filter(p => p.featured && p.stock > 0); return (f.length >= 5 ? f : items || []).slice(0, 5); }, [items]);
  const fresh = useMemo(() => [...(items || [])].sort((a, b) => b.isNew - a.isNew || b.id - a.id).filter(p => !loved.includes(p)).slice(0, 6), [items, loved]);
  const pictures = useMemo(() => Object.fromEntries((store?.categories || []).map(c => [c.slug, (by.get(DOORS[c.slug]) || (items || []).find(p => p.category === c.slug))?.imageHover])), [store, by, items]);
  return (
    <main id="main" className="home">
      <FrontWindow key={shoes.map(s => s.slug).join()} shoes={shoes} total={data?.total ?? ''} />
      {error && <div className="page"><Trouble error={error} retry={reload} /></div>}
      {!!store?.categories.length && <section className="home-doors"><h2>Where are you going?</h2><Doors categories={store.categories} pictures={pictures} /></section>}
      {!!loved.length && <section className="home-loved"><div className="head-row"><h2>The favourites</h2><Link className="link" to="/shoes">See all {data.total}</Link></div><div className="cards loved">{loved.map((p, i) => <Card key={p.id} product={p} big={i === 0} />)}</div></section>}
      <section className="home-size"><div className="head-row"><h2>Which size are you?</h2><p className="lead">Measure your foot from heel to toe, then pull the line to that number.</p></div><SizeRuler items={items} /></section>
      {!!fresh.length && <section className="home-new"><div className="head-row"><h2>Just in</h2><Link className="link" to="/shoes?sort=new">All the new pairs</Link></div><NewList items={fresh} /></section>}
    </main>
  );
}
