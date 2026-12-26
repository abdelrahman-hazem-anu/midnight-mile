import { useTitle } from '../../core/router.jsx';

const Out = ({ to, children }) => <a className="link" href={to} target="_blank" rel="noopener noreferrer">{children}</a>;
export default function About() {
  useTitle('About and credits, Midnight Mile', 'Who made this shop, and where its shoes, letters and tools come from.');
  return (
    <main id="main" className="page about">
      <h1>A shop that only exists at night</h1>
      <div className="about-text">
        <p className="lead">Midnight Mile is a university database project. The shop works from the first click to the last order, but nothing is sold, no bank is called and no box is sent.</p>
        <h2>The shoes</h2>
        <p>Every shoe here is a real pair that was scanned in 3D by Google Research and shared with the world as part of <Out to="https://research.google/blog/scanned-objects-by-google-research-a-dataset-of-3d-scanned-common-household-items/">Google Scanned Objects</Out> under the <Out to="https://creativecommons.org/licenses/by/4.0/">Creative Commons Attribution 4.0</Out> licence. We set each scan up in a small studio on the computer, under plain white light, and photographed it from four sides. The colours are the pair's own. Only the shoe in the front window is the 3D scan itself.</p>
        <p>The names and logos on the shoes belong to their makers. They did not take part in this project, and the prices, stock and some descriptions are made up for it.</p>
        <h2>The letters</h2>
        <p>The typeface is <Out to="https://fonts.google.com/specimen/Saira">Saira</Out> by Omnibus-Type, under the SIL Open Font Licence.</p>
        <h2>The tools</h2>
        <p>React and Vite for the pages, three.js for the front window, Express for the server, and one SQLite database for everything the shop knows.</p>
      </div>
    </main>
  );
}
