// The night desk's overview. Every day is a slat; the one you point at, and today, are the only loud ones.
import { Bars, busiest, Change, Chart, Heat, Plot, RangeTabs, useDash } from '../admin/charts.jsx';
import { Act, Empty, Page, Status, Thumb, useAdmin } from '../admin/ui.jsx';
import { Trouble } from '../common/bits.jsx';
import { post } from '../core/api.js';
import { ago, date, dateShort, money, num, plural } from '../core/format.js';
import { Link } from '../core/router.jsx';
import { useStore } from '../core/store.jsx';

const hello = () => { const h = new Date().getHours(); return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'; };
const share = n => (n * 100).toFixed(n * 100 < 10 ? 1 : 0) + '%';

/** Marks for the big chart: slats, with a small notch where the same day stood in the period before. */
function slats({ points, x, y, step, at, bottom }) {
  const w = Math.max(2, step - Math.min(4, step * .22)), last = points.length - 1;
  return <>
    <defs><linearGradient id="slat"><stop stopColor="#8ea3ee" /><stop offset=".45" stopColor="#6f86d6" /><stop offset="1" stopColor="#4b5fa8" /></linearGradient><linearGradient id="slat-loud"><stop stopColor="#ff6ab9" /><stop offset=".45" stopColor="#ff2399" /><stop offset="1" stopColor="#c01173" /></linearGradient></defs>
    {points.map((p, i) => <g key={p.key}>
      {p.value > 0 && <path d={`M${x(i) - w / 2} ${bottom}V${y(p.value) + 3}q0 -3 3 -3h${Math.max(0, w - 6)}q3 0 3 3V${bottom}z`} fill={`url(#${i === at || (at < 0 && i === last) ? 'slat-loud' : 'slat'})`} />}
      {p.before > 0 && <path d={`M${x(i) - w / 2} ${y(p.before)}h${w}`} stroke="#eef1fa" strokeWidth="2" opacity=".78" />}
    </g>)}
  </>;
}

function SizeRun({ sizes, order }) {
  const place = s => { const i = order.indexOf(s); return i < 0 ? 999 : i; }, rows = [...sizes].sort((a, b) => place(a.size) - place(b.size)), max = Math.max(1, ...rows.map(r => r.units));
  if (!rows.length) return <Empty>Sizes show up here with the first sale of the period.</Empty>;
  return <ul className="run">{rows.map(r => <li key={r.size} data-top={r.units === max ? '' : undefined}><b className="num">{num(r.units)}</b><i style={{ '--v': r.units / max }} aria-hidden="true" /><span>{r.size}</span></li>)}</ul>;
}

export default function Dashboard({ me }) {
  const dash = useDash(), { store, say } = useStore(), { can, changed } = useAdmin(), d = dash.data;
  const head = { title: `${hello()}, ${me.first_name}`, actions: <RangeTabs value={dash.range} onChange={dash.setRange} /> };
  if (dash.error && !d) return <Page {...head}><Trouble error={dash.error} retry={dash.reload} /></Page>;
  if (!d) return <Page {...head}><div className="dash-wait" role="status"><span className="a-sr">Loading the numbers</span><i /><i /><i /></div></Page>;
  const { kpis: k, previous: b } = d, weekly = d.range === 365, name = s => weekly ? `Week of ${dateShort(s.day)}` : dateShort(s.day);
  const points = d.series.map((s, i) => ({ key: s.day, label: dateShort(s.day), value: s.revenue, orders: s.orders, before: d.previousSeries[i]?.revenue || 0, full: name(s), then: d.previousSeries[i] && name(d.previousSeries[i]) }));
  const steps = [['new', 'to pack'], ['packed', 'to hand to the driver'], ['shipped', 'on the road']];
  const restock = async v => { await post('/admin/stock/' + v.variantId, { delta: 10, reason: 'restock' }); say(`10 more ${v.name} in ${v.size}.`); changed(); dash.reload(); };
  return (
    <Page {...head} className="dash" lead={<>{date(d.from)} to {date(d.to)}</>}>
      <ul className="dash-steps">{steps.map(([s, text]) => <li key={s}><Link to={'/admin/orders?status=' + s} data-some={d.status[s] ? '' : undefined}><b className="num">{num(d.status[s])}</b> <span>{d.status[s] === 1 ? 'order' : 'orders'} {text}</span></Link></li>)}<li><Link to="/admin/stock?view=low" data-some={d.lowCount ? '' : undefined}><b className="num">{num(d.lowCount)}</b> <span>{d.lowCount === 1 ? 'size' : 'sizes'} running low</span></Link></li></ul>
      <div className="dash-top" data-busy={dash.busy ? '' : undefined}>
        <div className="dash-hero" style={{ '--c': num(k.revenue).length }}><h2>Sales</h2><p className="dash-money num"><small>EGP</small> {num(k.revenue)}</p><p><Change now={k.revenue} before={b.revenue} /> <span className="a-small">than the {weekly ? 'year' : plural(d.range, 'day')} before</span></p></div>
        <dl className="dash-kpis">
          <div><dt>Orders</dt><dd>{num(k.orders)}</dd><Change now={k.orders} before={b.orders} /></div><div><dt>Average order</dt><dd>{money(k.average)}</dd><Change now={k.average} before={b.average} /></div>
          <div><dt>Pairs sold</dt><dd>{num(k.units)}</dd><Change now={k.units} before={b.units} /></div><div><dt>Cancelled</dt><dd>{share(k.cancelled)}</dd><Change now={k.cancelled} before={b.cancelled} share lessIsGood /></div>
        </dl>
      </div>
      <Chart className="dash-card dash-wide" title={weekly ? 'Sales by week' : 'Sales by day'} extra={<ul className="dash-key"><li><i data-now="" />This period</li><li><i data-then="" />The period before</li></ul>} table={{ columns: [weekly ? 'Week' : 'Day', 'Sales', 'Orders', 'Period before'], rows: points.map(p => [p.full, money(p.value), num(p.orders), money(p.before)]) }}>
        <Plot label={`Sales from ${date(d.from)} to ${date(d.to)}`} points={points} height={290} draw={slats} tip={p => <><b>{money(p.value)}</b><span>{p.full}, {plural(p.orders, 'order')}</span>{p.then && <span>{money(p.before)} on {p.then.replace('Week', 'week')}</span>}</>} />
      </Chart>
      <Chart className="dash-card" title="Size run" note="Pairs sold in every EU size." table={{ columns: ['Size', 'Pairs'], rows: d.sizes.map(s => [s.size, num(s.units)]) }}><SizeRun sizes={d.sizes} order={store?.sizes || []} /></Chart>
      <Chart className="dash-card" title="When people order" table={{ columns: ['Hour', 'Orders'], rows: Array.from({ length: 24 }, (_, h) => [`${String(h).padStart(2, '0')}:00`, num(d.hours.reduce((n, day) => n + day[h], 0))]) }}><Heat hours={d.hours}>{busiest(d.hours)}</Heat></Chart>
      <Chart className="dash-card dash-wide" title="Best sellers" table={{ columns: ['Shoe', 'Pairs', 'Sales', 'In stock'], rows: d.products.map(p => [p.name, num(p.units), money(p.revenue), num(p.stock)]) }}>
        {d.products.length ? <ol className="dash-best">{d.products.map((p, i) => <li key={p.id}><Link to={'/admin/products/' + p.id}><span className="dash-best-pic"><b>{i + 1}</b><img src={p.image} alt="" width="200" height="150" loading="lazy" /></span><strong>{p.name}</strong><span>{plural(p.units, 'pair')}, {money(p.revenue)}</span></Link></li>)}</ol> : <Empty>The first sale of this period puts a shoe here.</Empty>}
      </Chart>
      <section className="dash-card"><header className="dash-head"><h2>Running low</h2><Link className="a-link" to="/admin/stock?view=low">All {num(d.lowCount)}</Link></header>
        {d.low.length ? <ul className="dash-low">{d.low.slice(0, 6).map(v => <li key={v.variantId}><Thumb src={v.image} size={48} /><span className="a-two-lines"><b>{v.name}</b><small>{v.colour}, size {v.size}</small></span><b className="a-left" data-level={v.stock ? 'low' : 'out'}>{v.stock ? `${v.stock} left` : 'Sold out'}</b><Act className="a-btn a-btn-small" run={() => restock(v)} aria-label={`Add 10 to ${v.name}, size ${v.size}`}>+10</Act></li>)}</ul> : <Empty>Every size has enough stock.</Empty>}</section>
      <section className="dash-card"><header className="dash-head"><h2>Latest orders</h2><Link className="a-link" to="/admin/orders">All orders</Link></header>
        <ul className="dash-latest">{d.recent.slice(0, 7).map(o => <li key={o.id}><Link to={'/admin/orders/' + o.id}><span className="a-two-lines"><b>{o.name}</b><small className="num">{o.number}, {ago(o.placedAt)}</small></span><Status value={o.status} /><b className="num">{money(o.total)}</b></Link></li>)}</ul></section>
      <div className="dash-three">
        <Chart className="dash-card" title="By kind" table={{ columns: ['Kind', 'Sales', 'Pairs'], rows: d.categories.map(c => [c.name, money(c.revenue), num(c.units)]) }}><Bars rows={d.categories.map(c => ({ key: c.slug, name: c.name, value: c.revenue }))} read={money} /></Chart>
        <Chart className="dash-card" title="Where it goes" table={{ columns: ['City', 'Sales', 'Orders'], rows: d.cities.map(c => [c.city, money(c.revenue), num(c.orders)]) }}><Bars rows={d.cities.slice(0, 6).map(c => ({ key: c.city, name: c.city, value: c.orders }))} read={n => plural(n, 'order')} /></Chart>
        <Chart className="dash-card" title="Extras in the box" table={{ columns: ['Extra', 'Times', 'Sales'], rows: d.extras.map(e => [e.name, num(e.units), money(e.revenue)]) }}>{d.extras.length ? <Bars rows={d.extras.slice(0, 6).map(e => ({ key: e.group + e.name, name: e.name, value: e.units }))} read={n => plural(n, 'time')} /> : <Empty>Nobody added an extra in this period.</Empty>}</Chart>
      </div>
      {!can('products') && <p className="a-small">You can pack orders and count stock. Prices, products and codes are changed by a manager.</p>}
    </Page>
  );
}
