// Mint's script: its components, and the button that opens the send sheet.
import './components/total-balance.js';
import './components/card-carousel.js';
import './components/activity-list.js';
import './components/send-sheet.js';

document.getElementById('send').addEventListener('click', () => {
  document.querySelector('send-sheet').open();
});
