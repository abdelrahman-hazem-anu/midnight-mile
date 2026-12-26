import { Link, useTitle } from '../../core/router.jsx';
import RibWord from '../parts/RibWord.jsx';

export default function NotFound({ what }) {
  useTitle('Not here, Midnight Mile');
  return <main id="main" className="page lost"><RibWord text="404" ribs={18} still={[1, 1, 0, 1, .4, 0, 0, 1, 1, .2, 0, 1, 1, 1, 0, .6, 1, 0]} /><h1>This sign is stuck</h1><p className="lead">{what || 'There is no page at this address.'} The shoes are still where you left them.</p><div className="row"><Link className="btn btn-main" to="/shoes">See the shoes</Link><Link className="btn" to="/">Front page</Link></div></main>;
}
