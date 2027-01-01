// `prose` on its docs page, in three browsers: headings, lists and links look like ones again, a class
// on an element inside wins, and a not-prose box keeps Kbach's reset.
import { chromium, firefox, webkit } from 'playwright';
import { check, finish } from './check.js';

await Promise.all([chromium, firefox, webkit].map(async (type) => {
  const b = await type.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  await p.goto('http://localhost:5176/prose', { waitUntil: 'load' });
  const seen = await p.evaluate(() => {
    const [article, , , , kept] = [0, 1, 2, 3, 4].map((i) => document.querySelectorAll('[data-preview-canvas] .prose')[i]);
    const style = (el) => getComputedStyle(el);
    const small = document.querySelector('.prose-sm h3');
    const large = document.querySelector('.prose-xl h3');
    const inside = kept.querySelector('.not-prose p');
    const button = kept.querySelector('.not-prose a');
    return {
      heading: [parseFloat(style(article.querySelector('h2')).fontSize) / parseFloat(style(article).fontSize), style(article.querySelector('h2')).fontWeight, style(article.querySelector('h2')).marginTop],
      paragraph: parseFloat(style(article.querySelector('p')).marginBottom),
      link: style(article.querySelector('a')).textDecorationLine,
      list: [style(article.querySelector('ul')).listStyleType, parseFloat(style(article.querySelector('ul')).paddingLeft) > 20],
      last: style(article.lastElementChild).marginBottom,
      sizes: [parseFloat(style(small).fontSize), parseFloat(style(large).fontSize)],
      kept: [style(inside).marginTop, style(button).textDecorationLine, style(button).color],
    };
  });
  const is = (name, got, want) => check(JSON.stringify(got) === JSON.stringify(want), `${type.name()}: ${name} ${JSON.stringify(got)}`);
  is('a heading is bigger and bold, the first with no space above', seen.heading, [1.5, '700', '0px']);
  check(seen.paragraph >= 18, `${type.name()}: a paragraph has space under it (${seen.paragraph}px)`);
  is('a link has its line', seen.link, 'underline');
  is('a list has its dots', seen.list, ['disc', true]);
  is('no space under the last one', seen.last, '0px');
  is('prose-sm and prose-xl size the headings too', seen.sizes, [17.5, 25]);
  is('a not-prose box is left alone', seen.kept, ['0px', 'none', 'rgb(255, 255, 255)']);
  await b.close();
}));
finish();
