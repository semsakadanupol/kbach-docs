// The page's script: it brings in the page's components (each in its own file, as in a real
// project) and starts what moves.
import './components/site-header.js';
import './components/feature-card.js';
import './components/price-card.js';
import { typewriter } from './lib/typewriter.js';
import { countUp } from './lib/count-up.js';

typewriter(document.querySelector('[data-type]'), [
  'and the launch moves to Thursday, so the press kit goes out Monday.',
  'which means Maya can own the demo while Theo writes the post.',
  'so the waitlist gets the beta a full week before everyone else.',
]);

document.querySelectorAll('[data-count]').forEach(countUp);
