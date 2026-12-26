import { useTitle } from '../../core/router.jsx';
import { useLoad } from '../../core/store.jsx';
import { euSize } from '../find.js';
import SizeRuler from '../parts/SizeRuler.jsx';

const ROWS = Array.from({ length: 14 }, (_, i) => 22.5 + i * .5), table = Object.entries(ROWS.reduce((o, cm) => { (o[euSize(cm)] ||= []).push(cm); return o; }, {}));
export default function Size() {
  const { data } = useLoad('/products');
  useTitle('Size finder, Midnight Mile', 'Measure your foot in centimetres and find your European shoe size.');
  return (
    <main id="main" className="page size-page">
      <header className="shop-head"><h1>Which size are you?</h1><p className="lead">Pull the line to the length of your foot.</p></header>
      <SizeRuler items={data?.items} />
      <div className="size-how">
        <div><h2>How to measure</h2><ol><li>Put a sheet of paper against a wall and stand on it with your heel touching the wall.</li><li>Mark the end of your longest toe. It is not always the big one.</li><li>Measure from the edge of the paper to the mark. Do both feet and use the longer one.</li></ol><p className="quiet">Measure in the evening. Feet grow a little during the day, and that is when you will wear these.</p></div>
        <table><caption className="sr">Foot length and European size</caption><thead><tr><th scope="col">Foot</th><th scope="col">EU size</th></tr></thead><tbody>{table.map(([eu, cms]) => <tr key={eu}><td className="num">{cms.map(c => c.toFixed(1)).join(' or ')} cm</td><td className="num">{eu}</td></tr>)}</tbody></table>
      </div>
    </main>
  );
}
