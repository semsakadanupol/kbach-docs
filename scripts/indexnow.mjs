// Tells Bing and the other IndexNow engines that the pages changed, so they re-read them now. Run
// after a deploy is live: npm run indexnow It sends every address in the live sitemap. The key file
// in public/ (/<key>.txt) proves the site is ours and must stay there.
const SITE = 'https://kbach.vercel.app';
const KEY = '809d8f1108c2adbb629484a408591210';

const keyFile = await fetch(SITE + '/' + KEY + '.txt');
if (!keyFile.ok || (await keyFile.text()).trim() !== KEY) {
  console.error('The key file ' + SITE + '/' + KEY + '.txt is not live yet: deploy first.');
  process.exit(1);
}

const sitemap = await (await fetch(SITE + '/sitemap.xml')).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
if (urlList.length === 0) {
  console.error('No addresses in ' + SITE + '/sitemap.xml');
  process.exit(1);
}

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: SITE + '/' + KEY + '.txt', urlList }),
});
// 200: received; 202: received, the key is still being checked
console.log('IndexNow: ' + res.status + ' ' + res.statusText + ' for ' + urlList.length + ' addresses');
if (res.status >= 300) {
  console.error(await res.text());
  process.exit(1);
}
