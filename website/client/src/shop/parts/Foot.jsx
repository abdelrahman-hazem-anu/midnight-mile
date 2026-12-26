import { money } from '../../core/format.js';
import { Link } from '../../core/router.jsx';
import { useStore } from '../../core/store.jsx';
import RibWord from './RibWord.jsx';

export default function Foot() {
  const { store, me } = useStore(), s = store?.settings;
  return (
    <footer className="foot">
      <dl className="foot-facts">
        <div><dt>Delivery</dt><dd>{s ? <>{money(s.deliveryFee)} to any city in Egypt{s.freeDeliveryFrom > 0 && <>, free from {money(s.freeDeliveryFrom)}</>}.</> : 'To any city in Egypt.'}</dd></div>
        <div><dt>Paying</dt><dd>Cash at your door, or a card.</dd></div>
        <div><dt>Changed your mind?</dt><dd>Cancel in your account until we pack the box.</dd></div>
        <div><dt>Not sure about the size?</dt><dd><Link className="link" to="/size">Measure your foot</Link>, it takes a minute.</dd></div>
      </dl>
      <RibWord text="Midnight Mile" />
      <div className="foot-end">
        <nav aria-label="More pages"><Link to="/shoes"><span className="slat-text">Shoes</span></Link><Link to="/size"><span className="slat-text">Size finder</span></Link><Link to="/track"><span className="slat-text">Track an order</span></Link><Link to={me ? '/account' : '/sign-in'}><span className="slat-text">{me ? 'Account' : 'Sign in'}</span></Link><Link to="/about"><span className="slat-text">About and credits</span></Link></nav>
        <p>A database class project. Nothing here is really sold.</p>
      </div>
    </footer>
  );
}
