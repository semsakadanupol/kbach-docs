// The Explorer's picking and moving, as VS Code's: Ctrl-click adds a row, Shift-click a run, the
// arrow keys move; the picked rows drag onto a folder together (or Cut and Paste), and every
// import of a moved file follows it, with an Undo; Delete takes all the picked ones. The kind's
// own files stay where they are.
import { chromium } from 'playwright';
import { check, finish, pageErrors } from './check.js';
import { withAllFiles } from './studio.js';

const BASE = 'http://localhost:5176';
const b = await chromium.launch();
const ctx = await b.newContext({ viewport: { width: 1500, height: 950 } });
await withAllFiles(ctx);
const p = await ctx.newPage();
const errors = pageErrors(p);
const canvas = p.frameLocator('iframe[title="Playground canvas"]');
const explorer = 'nav[aria-label="Explorer"]';
const row = (path) => p.locator(`${explorer} button[data-path="${path}"]`);
const picked = () => p.locator(`${explorer} li[aria-selected="true"] > button[data-path]`).evaluateAll((els) => els.map((e) => e.dataset.path));
const treePaths = () => p.locator(`${explorer} button[data-path]`).evaluateAll((els) => els.map((e) => e.dataset.path));
const notice = () => p.locator('[role="status"]').filter({ hasText: /Moved|Deleted|back|Put back/ }).first().textContent().catch(() => '');
const fileText = async (path) => {
  await row(path).click();
  await p.waitForTimeout(250);
  return p.$$eval('.cm-editor:visible .cm-line', (ls) => ls.map((l) => l.textContent).join('\n'));
};
const shown = () => canvas.getByText('Good morning, Sam').isVisible().catch(() => false);
const C = 'src/components/';

await p.goto(BASE + '/playground?m=1#example=ledger', { waitUntil: 'networkidle' });
await p.evaluate(() => localStorage.clear());
await p.reload({ waitUntil: 'networkidle' });
await p.waitForSelector(explorer);
await p.waitForTimeout(800);

// --- picking: a click, Ctrl-click, Shift-click, the arrow keys
await row(C + 'Sidebar.jsx').click();
await row(C + 'TopBar.jsx').click({ modifiers: ['Control'] });
check(JSON.stringify(await picked()) === JSON.stringify([C + 'Sidebar.jsx', C + 'TopBar.jsx']), 'Ctrl-click adds a row to the picked ones (' + (await picked()) + ')');
await row(C + 'Sidebar.jsx').click();
await row(C + 'SpendingDonut.jsx').click({ modifiers: ['Shift'] });
check(JSON.stringify(await picked()) === JSON.stringify([C + 'Sidebar.jsx', C + 'Sparkline.jsx', C + 'SpendingDonut.jsx']), 'Shift-click picks the run of rows between (' + (await picked()) + ')');
await row(C + 'Sidebar.jsx').click();
await p.keyboard.press('ArrowDown');
await p.keyboard.press('Shift+ArrowDown');
check(JSON.stringify(await picked()) === JSON.stringify([C + 'Sparkline.jsx', C + 'SpendingDonut.jsx']) && (await p.evaluate(() => document.activeElement?.dataset.path)) === C + 'SpendingDonut.jsx', '↓ moves to the next row, Shift+↓ adds it, and the focus follows (' + (await picked()) + ')');
check((await row('src/App.jsx').getAttribute('draggable')) === 'false' && (await row(C + 'TopBar.jsx').getAttribute('draggable')) === 'true', 'the reader’s files drag; the kind’s own (src/App.jsx) don’t');

// --- a new folder, then two files dragged into it together
await p.locator(`${explorer} ul[role="tree"]`).click({ position: { x: 60, y: (await p.locator(`${explorer} ul[role="tree"]`).boundingBox()).height - 6 } });
await p.click('button[aria-label="New Folder"]');
await p.fill('input[aria-label="New folder name"]', 'src/layout');
await p.keyboard.press('Enter');
await p.waitForTimeout(300);
await row(C + 'StatCard.jsx').click();
await row(C + 'TopBar.jsx').click({ modifiers: ['Control'] });
await row(C + 'TopBar.jsx').dragTo(row('src/layout/'));
await p.waitForTimeout(600);
let paths = await treePaths();
check(paths.includes('src/layout/StatCard.jsx') && paths.includes('src/layout/TopBar.jsx') && !paths.includes(C + 'StatCard.jsx') && !paths.includes(C + 'TopBar.jsx'), 'the two picked files dragged onto a folder both go in it');
const said = await notice();
check(/Moved 2 items to src\/layout, and updated the imports in 2 files/.test(said), 'a notice says what moved and where, and which imports changed (' + said + ')');
const app = await fileText('src/App.jsx');
const statCard = await fileText('src/layout/StatCard.jsx');
check(app.includes("from './layout/StatCard'") && app.includes("from './layout/TopBar'") && app.includes("from './components/Sidebar'"), 'App.jsx imports them from their new folder; the others stay');
check(statCard.includes("from '../components/Sparkline'") && statCard.includes("from '../lib/format'"), 'a moved file’s own import is pointed from where it is now (../components/Sparkline)');
await p.waitForTimeout(1500);
check(await shown(), 'the page still runs, from the moved files');

// --- Undo puts it all back
await p.locator('[role="status"] button:has-text("Undo")').click();
await p.waitForTimeout(500);
paths = await treePaths();
check(paths.includes(C + 'StatCard.jsx') && !paths.includes('src/layout/StatCard.jsx') && (await fileText('src/App.jsx')).includes("from './components/StatCard'"), 'Undo moves them back, with the imports as they were');

// --- Cut and Paste, from the keyboard
await row('src/lib/format.js').click();
await p.keyboard.press('Control+x');
check((await row('src/lib/format.js').evaluate((e) => getComputedStyle(e).opacity)) === '0.5', 'Ctrl+X dims what it cut');
await row('src/').focus();
await p.keyboard.press('Control+v');
await p.waitForTimeout(500);
paths = await treePaths();
check(paths.includes('src/format.js') && !paths.includes('src/lib/format.js') && (await fileText(C + 'StatCard.jsx')).includes("from '../format'"), 'Ctrl+V moves it into the focused folder, and its importers follow (../format)');

// --- Delete takes every picked file, and Undo brings them back
await row(C + 'Sparkline.jsx').click();
await row(C + 'Transactions.jsx').click({ modifiers: ['Control'] });
await p.keyboard.press('Delete');
await p.waitForTimeout(400);
paths = await treePaths();
check(!paths.includes(C + 'Sparkline.jsx') && !paths.includes(C + 'Transactions.jsx') && /Deleted 2 items/.test(await notice()), 'Delete takes both picked files');
await p.locator('[role="status"] button:has-text("Undo")').click();
await p.waitForTimeout(400);
paths = await treePaths();
check(paths.includes(C + 'Sparkline.jsx') && paths.includes(C + 'Transactions.jsx'), 'and Undo brings both back');

// --- a folder can't go inside itself; the kind's own file can't be cut
await row('src/lib/').dragTo(row('src/lib/data.js'));
await p.waitForTimeout(300);
check((await treePaths()).includes('src/lib/data.js'), 'a folder dropped on its own file stays where it is');
await row('src/App.jsx').click();
await p.keyboard.press('Control+x');
check((await row('src/App.jsx').evaluate((e) => getComputedStyle(e).opacity)) === '1', 'the kind’s own file (App.jsx) can’t be cut');

check(errors.length === 0, 'no page errors ' + JSON.stringify(errors));
await b.close();
finish();
