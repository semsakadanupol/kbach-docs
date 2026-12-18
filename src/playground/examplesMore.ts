import type { ExampleSource } from './examples';

// Every playground example but the first, loaded when they're needed (loadExamples, examples.ts).
import productHtml from '../../content/playground/2-product/index.html?raw';
import productScript from '../../content/playground/2-product/script.js?raw';
import productApp from '../../content/playground/2-product/App.jsx?raw';
import productConfig from '../../content/playground/2-product/kbach.config.js?raw';
import navbarHtml from '../../content/playground/3-navbar/index.html?raw';
import navbarScript from '../../content/playground/3-navbar/script.js?raw';
import navbarApp from '../../content/playground/3-navbar/App.jsx?raw';
import navbarConfig from '../../content/playground/3-navbar/kbach.config.js?raw';
import pricingHtml from '../../content/playground/4-pricing/index.html?raw';
import pricingScript from '../../content/playground/4-pricing/script.js?raw';
import pricingApp from '../../content/playground/4-pricing/App.jsx?raw';
import pricingConfig from '../../content/playground/4-pricing/kbach.config.js?raw';
import signupHtml from '../../content/playground/5-signup/index.html?raw';
import signupScript from '../../content/playground/5-signup/script.ts?raw';
import signupApp from '../../content/playground/5-signup/App.tsx?raw';
import signupConfig from '../../content/playground/5-signup/kbach.config.js?raw';
import dashboardHtml from '../../content/playground/6-dashboard/index.html?raw';
import dashboardScript from '../../content/playground/6-dashboard/script.js?raw';
import dashboardApp from '../../content/playground/6-dashboard/App.jsx?raw';
import dashboardConfig from '../../content/playground/6-dashboard/kbach.config.js?raw';
import blogHtml from '../../content/playground/7-blog/index.html?raw';
import blogScript from '../../content/playground/7-blog/script.js?raw';
import blogApp from '../../content/playground/7-blog/App.jsx?raw';
import blogConfig from '../../content/playground/7-blog/kbach.config.js?raw';
import todoHtml from '../../content/playground/8-todo/index.html?raw';
import todoScript from '../../content/playground/8-todo/script.js?raw';
import todoApp from '../../content/playground/8-todo/App.jsx?raw';
import todoConfig from '../../content/playground/8-todo/kbach.config.js?raw';
import tabsHtml from '../../content/playground/9-tabs/index.html?raw';
import tabsScript from '../../content/playground/9-tabs/script.js?raw';
import tabsApp from '../../content/playground/9-tabs/App.jsx?raw';
import tabsConfig from '../../content/playground/9-tabs/kbach.config.js?raw';
import chatHtml from '../../content/playground/10-chat/index.html?raw';
import chatScript from '../../content/playground/10-chat/script.js?raw';
import chatApp from '../../content/playground/10-chat/App.jsx?raw';
import chatConfig from '../../content/playground/10-chat/kbach.config.js?raw';
import themeHtml from '../../content/playground/11-theme/index.html?raw';
import themeScript from '../../content/playground/11-theme/script.js?raw';
import themeApp from '../../content/playground/11-theme/App.jsx?raw';
import themeConfig from '../../content/playground/11-theme/kbach.config.js?raw';
import animationsHtml from '../../content/playground/12-animations/index.html?raw';
import animationsScript from '../../content/playground/12-animations/script.js?raw';
import animationsApp from '../../content/playground/12-animations/App.jsx?raw';
import animationsConfig from '../../content/playground/12-animations/kbach.config.js?raw';
import colorsHtml from '../../content/playground/13-colors/index.html?raw';
import colorsScript from '../../content/playground/13-colors/script.js?raw';
import colorsApp from '../../content/playground/13-colors/App.jsx?raw';
import colorsConfig from '../../content/playground/13-colors/kbach.config.js?raw';

export const MORE: ExampleSource[] = [
  { id: '2-product', html: productHtml, script: productScript, app: productApp, config: productConfig, tags: ['responsive', 'states', 'dark'] },
  { id: '3-navbar', html: navbarHtml, script: navbarScript, app: navbarApp, config: navbarConfig, tags: ['responsive', 'animation', 'states'] },
  { id: '4-pricing', html: pricingHtml, script: pricingScript, app: pricingApp, config: pricingConfig, tags: ['responsive', 'states', 'dark'] },
  { id: '5-signup', html: signupHtml, script: signupScript, ts: true, app: signupApp, config: signupConfig, tags: ['forms', 'states', 'typescript'] },
  { id: '6-dashboard', html: dashboardHtml, script: dashboardScript, app: dashboardApp, config: dashboardConfig, tags: ['responsive', 'dark', 'states'] },
  { id: '7-blog', html: blogHtml, script: blogScript, app: blogApp, config: blogConfig, tags: ['responsive', 'states'] },
  { id: '8-todo', html: todoHtml, script: todoScript, app: todoApp, config: todoConfig, tags: ['forms', 'states', 'animation'] },
  { id: '9-tabs', html: tabsHtml, script: tabsScript, app: tabsApp, config: tabsConfig, tags: ['animation', 'states'] },
  { id: '10-chat', html: chatHtml, script: chatScript, app: chatApp, config: chatConfig, tags: ['responsive', 'animation', 'forms'] },
  { id: '11-theme', html: themeHtml, script: themeScript, app: themeApp, config: themeConfig, tags: ['dark', 'config', 'states'] },
  { id: '12-animations', html: animationsHtml, script: animationsScript, app: animationsApp, config: animationsConfig, tags: ['animation', 'config'] },
  { id: '13-colors', html: colorsHtml, script: colorsScript, app: colorsApp, config: colorsConfig, tags: ['states', 'responsive'] },
];
