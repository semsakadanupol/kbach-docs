// Runs INSIDE the playground canvas (imported ?raw and inlined into the
// iframe's srcdoc as a classic script, untouched by the bundler).
//
// The canvas is sandboxed WITHOUT allow-same-origin, so the reader's own
// script can't reach the docs page; the page can't reach in either. All
// talk goes through postMessage, tagged and stamped with this document's
// generation so a message from a replaced canvas is ignored:
//   in : html (morph the body to it), css (replace the stylesheet), dark
//   out: ready, classes (newly seen class names), console, clear, page (its title and edge colors)
(function () {
  var me = document.currentScript;
  var GEN = Number(me.getAttribute('data-gen'));
  // the reader's script starts this many lines into the document
  var OFFSET = Number(me.getAttribute('data-offset'));
  var TAG = 'kbach-playground';

  function post(msg) {
    msg.kb = TAG;
    msg.gen = GEN;
    try {
      parent.postMessage(msg, '*');
    } catch (e) {
      // not cloneable: nothing to do
    }
  }

  // (storage: canvas-storage.js, the first script in the <head>, gives the page one)

  // --- console ---------------------------------------------------------------
  function show(value, depth) {
    if (typeof value === 'string') return depth ? JSON.stringify(value) : value;
    if (value === undefined) return 'undefined';
    if (value === null) return 'null';
    if (typeof value === 'function') return 'ƒ ' + (value.name || 'anonymous') + '()';
    if (typeof value === 'symbol' || typeof value === 'bigint') return String(value);
    if (typeof value !== 'object') return String(value);
    if (value instanceof Error) return value.name + ': ' + value.message;
    if (value instanceof Element) {
      var cls = value.getAttribute('class');
      return '<' + value.tagName.toLowerCase() + (value.id ? '#' + value.id : '') + (cls ? ' class="' + cls + '"' : '') + '>';
    }
    if (depth > 2) return Array.isArray(value) ? '[…]' : '{…}';
    try {
      if (Array.isArray(value)) return '[' + value.slice(0, 50).map(function (v) { return show(v, depth + 1); }).join(', ') + (value.length > 50 ? ', …' : '') + ']';
      if (value instanceof Map) return 'Map(' + value.size + ')';
      if (value instanceof Set) return 'Set(' + value.size + ') ' + show(Array.from(value), depth + 1);
      var keys = Object.keys(value);
      return '{ ' + keys.slice(0, 30).map(function (k) { return k + ': ' + show(value[k], depth + 1); }).join(', ') + (keys.length > 30 ? ', …' : '') + ' }';
    } catch (e) {
      return Object.prototype.toString.call(value);
    }
  }

  /** What was logged as text, its %s, %d, %o and %c filled in as a browser does. */
  function format(args) {
    var rest = args.slice(1);
    var first = args[0];
    if (typeof first === 'string') {
      first = first.replace(/%([sdifoOc%])/g, function (all, kind) {
        if (kind === '%') return '%';
        if (!rest.length) return all;
        var value = rest.shift();
        return kind === 'c' ? '' : kind === 'd' || kind === 'i' ? String(parseInt(value, 10)) : kind === 'f' ? String(parseFloat(value)) : show(value, kind === 's' ? 0 : 1);
      });
    }
    return (args.length ? [first] : []).concat(rest).map(function (a) { return show(a, 0); }).join(' ');
  }

  ['log', 'info', 'warn', 'error', 'debug'].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments);
      // (React's own advert for its browser extension: nothing to do with the page)
      if (/Download the React DevTools/.test(args[0])) return;
      post({ type: 'console', level: level === 'debug' ? 'log' : level, text: format(args) });
      return original.apply(console, args);
    };
  });
  var originalClear = console.clear;
  console.clear = function () {
    post({ type: 'clear' });
    return originalClear.call(console);
  };

  /** A line in the reader's script, or null when the error came from somewhere else. */
  function scriptLine(lineno) {
    var line = lineno - OFFSET;
    return OFFSET > 0 && line >= 1 ? line : null;
  }

  // --- errors: the console's line, and the whole error for the screen over the result ------------
  // (errors.ts reads these; ErrorScreen.tsx draws it)
  try {
    Error.stackTraceLimit = 50;
  } catch (e) {
    // only Chrome's has it
  }

  // the project's files are data: URLs in the import map, named @play/<path>; the rest are libraries
  var names = null;
  function nameOf(url) {
    if (!names) {
      names = new Map();
      try {
        var imports = JSON.parse(document.querySelector('script[type="importmap"]').textContent).imports;
        for (var key in imports) names.set(imports[key], key);
      } catch (e) {
        // a page with no import map has no files of its own
      }
    }
    return names.get(url) || null;
  }

  /** Where a URL and a line are: a file of the project (true: its main script), or a library. */
  function placeOf(url, line) {
    if (/^about:srcdoc/.test(url)) {
      var own = line ? scriptLine(line) : null;
      return own ? { file: true, line: own } : { lib: 'the preview' };
    }
    var name = nameOf(url);
    if (name && name.indexOf('@play/') === 0) return { file: name.slice(6), line: line };
    if (name) return { lib: name.replace(/\/(?:__phone|jsx-(?:dev-)?runtime)$/, '') };
    var lib = /^https?:\/\/[^/]+\/(?:\*)?((?:@[^/@]+\/)?[^/@]+)@/.exec(url);
    return { lib: lib ? lib[1] : null };
  }

  /** A stack as { name, file, lib, line } steps: Chrome's "at name (url:1:2)", others' "name@url:1:2". */
  function framesOf(stack) {
    var out = [];
    String(stack || '').split('\n').forEach(function (row) {
      var at = row.search(/(?:data:|https?:|about:|blob:)/);
      var name = (at < 0 ? row : row.slice(0, at)).replace(/^\s*at\s+/, '').replace(/[@(\s]+$/, '').replace(/^(?:async|new)\s+/, '').replace(/^(?:Object|Module|exports)\./, '');
      // (React has no place for a component that uses no hooks, only its name)
      if (at < 0) {
        if (/^[A-Z]\w*$/.test(name.replace(/[\s(<].*$/, ''))) out.push({ name: name.replace(/[\s(<].*$/, ''), file: null, lib: null, line: null });
        return;
      }
      var end = /:(\d+):(\d+)\)?\s*$/.exec(row);
      var url = end ? row.slice(at, end.index) : row.slice(at);
      var place = placeOf(url, end ? Number(end[1]) : null);
      out.push({ name: name === '<anonymous>' || name === 'module code' ? '' : name, file: place.file || null, lib: place.lib || null, line: place.line || null });
    });
    return out;
  }

  var seen = new WeakSet();
  /** Tells the playground: `where` is what the browser says of an error with no stack (a typo). */
  function report(error, where, componentStack) {
    if (error && typeof error === 'object') {
      if (seen.has(error)) return;
      seen.add(error);
    }
    where = where || {};
    var is = error instanceof Error || (error && typeof error.message === 'string');
    var name = is ? error.name || 'Error' : /^(?:Uncaught )?(\w*Error): /.test(where.message || '') ? RegExp.$1 : '';
    var message = is ? error.message : where.message ? where.message.replace(/^(?:Uncaught )?(?:\w*Error: )?/, '') : show(error, 0);
    var stack = is ? framesOf(error.stack).filter(function (f) { return f.file || f.lib; }) : [];
    var place = where.url && !stack.some(function (f) { return f.file; }) ? placeOf(where.url, where.line) : {};
    var components = framesOf(componentStack).filter(function (f) { return !f.lib; });
    var top = stack.filter(function (f) { return f.file; })[0] || place;
    var says = (where.promise ? 'Unhandled promise rejection: ' : 'Uncaught ') + (name && !where.promise ? name + ': ' : '') + message;
    post({ type: 'console', level: 'error', text: says, line: top.line || null, file: typeof top.file === 'string' ? top.file : null });
    post({ type: 'problem', name: name, message: message, file: place.file || null, line: place.line || null, column: place.file ? where.column : null, stack: stack, components: components });
  }

  window.addEventListener('error', function (e) {
    // (capture: a script that couldn't be fetched says so on its own element, with no message)
    if (e.target && e.target !== window) {
      if (e.target.tagName === 'SCRIPT' && e.target.type === 'module') report(null, { message: 'A package the page imports didn’t load. Check your connection, then run it again.' });
      return;
    }
    // (a browser's own notice, not an error in the page)
    if (/^ResizeObserver loop/.test(e.message)) return;
    report(e.error, { message: e.message, url: e.filename, line: e.lineno, column: e.colno });
  }, true);
  window.addEventListener('unhandledrejection', function (e) {
    report(e.reason, { promise: true });
  });
  // React's: what a component throws while it's drawn, with the components around it (withMount)
  window.__kbRoot = {
    onUncaughtError: function (error, info) { report(error, null, info && info.componentStack); },
  };

  // dialogs can't open in the sandbox; say what they would have shown
  window.alert = function (m) {
    console.info('alert: ' + show(m, 0));
  };
  window.confirm = function (m) {
    console.info('confirm: ' + show(m, 0) + ' (answered OK)');
    return true;
  };
  window.prompt = function (m, d) {
    console.info('prompt: ' + show(m, 0) + ' (answered with the default)');
    return d === undefined ? null : String(d);
  };

  // --- loop guard: the playground's transform calls this in every loop body --
  var loopStart = 0;
  var loopLast = 0;
  window.__kbLoop = function (line) {
    var now = performance.now();
    if (now - loopLast > 50) loopStart = now; // a new burst of looping
    loopLast = now;
    if (now - loopStart > 2000) {
      loopLast = 0;
      throw new RangeError('Stopped the loop on line ' + line + ': it ran for over 2 seconds without a break (an infinite loop?)');
    }
  };

  // --- links and forms are for looking at, not for going anywhere -------------
  document.addEventListener(
    'click',
    function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href], area[href]') : null;
      if (!a) return;
      e.preventDefault();
      var href = a.getAttribute('href') || '';
      if (href.charAt(0) === '#') {
        var id = decodeURIComponent(href.slice(1));
        var target = id ? document.getElementById(id) : null;
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // as a browser does: "#" and "#top" (with no element of that id) are the top of the page
        else if (!id || id.toLowerCase() === 'top') window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    true,
  );
  document.addEventListener('submit', function (e) { e.preventDefault(); }, true);

  // --- class names: report each new one, so the page can generate its CSS ----
  var seen = new Set();
  var pending = false;
  function collect() {
    pending = false;
    var fresh = [];
    var els = document.querySelectorAll('[class]');
    for (var i = 0; i < els.length; i++) {
      var list = (els[i].getAttribute('class') || '').split(/\s+/);
      for (var j = 0; j < list.length; j++) {
        var c = list[j];
        if (c && !seen.has(c)) {
          seen.add(c);
          fresh.push(c);
        }
      }
    }
    if (fresh.length) post({ type: 'classes', list: fresh });
  }
  // --- variant groups: a class React or a script writes as hover:(a b) becomes hover:a hover:b,
  // here in the observer's callback, before the browser paints (canvas-groups.js)
  function flattenGroups() {
    if (typeof __kbFlatClasses !== 'function') return;
    var els = document.querySelectorAll('[class*=":("]');
    for (var i = 0; i < els.length; i++) {
      var was = els[i].getAttribute('class');
      var flat = __kbFlatClasses(was);
      if (flat !== was) els[i].setAttribute('class', flat);
    }
  }
  function schedule() {
    flattenGroups();
    var own = document.querySelectorAll('[style*="safe-area-inset-"]');
    for (var i = 0; i < own.length; i++) safeRule(own[i]);
    if (pending) return;
    pending = true;
    Promise.resolve().then(collect);
  }

  // --- morph: change only what differs, so animations and hover state survive
  function sameKind(a, b) {
    return a.nodeType === b.nodeType && (a.nodeType !== 1 || a.tagName === b.tagName);
  }
  function syncNode(live, next) {
    if (live.nodeType !== 1) {
      if (live.nodeValue !== next.nodeValue) live.nodeValue = next.nodeValue;
      return;
    }
    var i;
    var attrs = Array.prototype.slice.call(live.attributes);
    for (i = 0; i < attrs.length; i++) if (!next.hasAttribute(attrs[i].name)) live.removeAttribute(attrs[i].name);
    var nextAttrs = next.attributes;
    for (i = 0; i < nextAttrs.length; i++) if (live.getAttribute(nextAttrs[i].name) !== nextAttrs[i].value) live.setAttribute(nextAttrs[i].name, nextAttrs[i].value);
    syncChildren(live, next);
  }
  function syncChildren(live, next) {
    var liveKids = Array.prototype.slice.call(live.childNodes);
    var nextKids = Array.prototype.slice.call(next.childNodes);
    for (var i = 0; i < nextKids.length; i++) {
      var l = liveKids[i];
      var n = nextKids[i];
      if (!l) live.appendChild(n);
      else if (sameKind(l, n)) syncNode(l, n);
      else live.replaceChild(n, l);
    }
    for (var k = nextKids.length; k < liveKids.length; k++) live.removeChild(liveKids[k]);
  }
  function morph(html) {
    var template = document.createElement('template'); // parsed inert: nothing runs
    template.innerHTML = html;
    syncChildren(document.body, template.content);
  }

  function setCss(css) {
    var style = document.getElementById('kb-css');
    if (style && style.textContent !== css) {
      style.textContent = css;
      applyScheme();
    }
  }

  // The moon button and @media (prefers-color-scheme): a sandboxed srcdoc page
  // always sees the OS setting, so the canvas rewrites those media rules in its
  // own sheets (kbach.css with darkMode 'media', and the reader's inline
  // <style>s) to match the button. The text the reader sees is untouched.
  // An HTML page's CDN script (kbach-browser) adds its rules later, one by one
  // with insertRule (no mutation shows that) and its color variables as a
  // <style>'s text: both are caught, so they follow the button too.
  // the moon button's state this page was made with (canvas.ts puts the dark class on <html>)
  var previewDark = document.documentElement.classList.contains('dark');
  var schemeQueued = false;
  function queueScheme() {
    if (schemeQueued) return;
    schemeQueued = true;
    requestAnimationFrame(function () {
      schemeQueued = false;
      applyScheme();
    });
  }
  var insertRule = CSSStyleSheet.prototype.insertRule;
  CSSStyleSheet.prototype.insertRule = function () {
    var at = insertRule.apply(this, arguments);
    queueScheme();
    return at;
  };
  new MutationObserver(queueScheme).observe(document.head, { childList: true, characterData: true, subtree: true });
  function applyScheme() {
    var dark = document.documentElement.classList.contains('dark');
    for (var i = 0; i < document.styleSheets.length; i++) {
      var rules;
      try {
        rules = document.styleSheets[i].cssRules;
      } catch (e) {
        continue; // a cross-origin sheet (the fonts)
      }
      schemeRules(rules, dark);
    }
  }
  // Each media feature the canvas answers itself becomes a condition that's always true or always
  // false, so the rest of the query still counts: (hover: hover) and (min-width: 768px) is false
  // on a touch screen at any width, (prefers-color-scheme: dark) and (min-width: …) follows both.
  var TRUE_Q = '(min-width: 0px)';
  var FALSE_Q = '(max-width: 0px)';
  var touchFeature = /\(\s*(any-)?(hover|pointer)\s*:\s*(hover|none|coarse|fine)\s*\)/gi;
  var schemeFeature = /\(\s*prefers-color-scheme\s*:\s*(dark|light)\s*\)/gi;
  /** A media query as this canvas answers it: the moon button's scheme (rules only), and a touch screen's hover and pointer on a phone or tablet. */
  function emulateQuery(query, withScheme, dark) {
    var q = query;
    if (withScheme) q = q.replace(schemeFeature, function (_, s) { return (s.toLowerCase() === 'dark') === dark ? TRUE_Q : FALSE_Q; });
    if (device && device.touch) {
      q = q.replace(touchFeature, function (_, any, kind, value) {
        // a touch screen: no hover, a coarse pointer
        var yes = kind.toLowerCase() === 'hover' ? value.toLowerCase() === 'none' : value.toLowerCase() === 'coarse';
        return yes ? TRUE_Q : FALSE_Q;
      });
    }
    return q;
  }
  var safeEnv = /env\(\s*safe-area-inset-(top|right|bottom|left)/g;
  function safeRule(el) {
    var css = el.style.cssText;
    if (css.indexOf('safe-area-inset-') >= 0) el.style.cssText = css.replace(safeEnv, 'var(--kb-safe-$1');
  }
  var emulated = /prefers-color-scheme|hover|pointer/i;
  function schemeRules(rules, dark) {
    for (var j = 0; j < rules.length; j++) {
      var rule = rules[j];
      if (rule.media && rule.cssRules) {
        var original = rule.__kbMedia || rule.media.mediaText;
        if (emulated.test(original)) {
          rule.__kbMedia = original;
          var next = emulateQuery(original, true, dark);
          if (rule.media.mediaText !== next) rule.media.mediaText = next;
        }
      }
      if (rule.style && !rule.__kbSafe) {
        rule.__kbSafe = true;
        safeRule(rule);
      }
      if (rule.cssRules) schemeRules(rule.cssRules, dark);
    }
  }

  // --- a phone or tablet in the device view. A srcdoc page sees the computer it runs on; on a
  // phone or tablet the canvas answers as the device would:
  //   - CSS and matchMedia: no hover, a coarse pointer (emulateQuery)
  //   - a round touch cursor; no scrollbars
  //   - a drag scrolls the page or the box under it, with a flick, and doesn't click or select
  //   - screen.width/height, screen.orientation, navigator.maxTouchPoints and ontouchstart are the
  //     device's, and a rotation fires orientationchange
  //   - the safe area of a page that runs under the bars: env(safe-area-inset-*) in its CSS becomes
  //     var(--kb-safe-*) (safeRule), as nothing can set env() itself; and window.__kbSafeArea, with a 'kb-safe-area' event when it
  //     changes (the react-native-safe-area-context the preview loads reads them)
  // The page sets the device when it builds the canvas (data-device: touch,landscape,width,height
  // and the safe area's top,right,bottom,left) and sends changes as messages, so switching doesn't
  // reload.
  var device = null;
  (function () {
    var d = (me.getAttribute('data-device') || '').split(',');
    if (d.length >= 4) device = { touch: d[0] === '1', landscape: d[1] === '1', w: Number(d[2]), h: Number(d[3]) };
    if (device && d.length === 8) device.safe = { t: Number(d[4]), r: Number(d[5]), b: Number(d[6]), l: Number(d[7]) };
  })();
  var safeStyle = document.createElement('style');
  safeStyle.id = 'kb-safe';
  function safeArea() {
    var s = device && device.safe;
    var next = { top: s ? s.t : 0, right: s ? s.r : 0, bottom: s ? s.b : 0, left: s ? s.l : 0 };
    var was = window.__kbSafeArea;
    window.__kbSafeArea = next;
    safeStyle.textContent = ':root { --kb-safe-top: ' + next.top + 'px; --kb-safe-right: ' + next.right + 'px; --kb-safe-bottom: ' + next.bottom + 'px; --kb-safe-left: ' + next.left + 'px; }';
    if (!safeStyle.isConnected) (document.head || document.documentElement).appendChild(safeStyle);
    if (was && (was.top !== next.top || was.right !== next.right || was.bottom !== next.bottom || was.left !== next.left))
      window.dispatchEvent(new Event('kb-safe-area'));
  }
  safeArea();

  var nativeMatchMedia = window.matchMedia;
  window.matchMedia = function (query) {
    // (the scheme stays the OS's here: a page's own "system" mode reads it)
    return nativeMatchMedia.call(window, emulateQuery(String(query), false, false));
  };

  function override(target, name, get) {
    try {
      Object.defineProperty(target, name, { configurable: true, get: get });
    } catch (e) {
      // not overridable here: the real value stays
    }
  }
  function nativeGetter(proto, name, self) {
    var desc = Object.getOwnPropertyDescriptor(proto, name);
    return function () {
      return desc && desc.get ? desc.get.call(self) : undefined;
    };
  }
  ['width', 'availWidth', 'height', 'availHeight'].forEach(function (name) {
    var real = nativeGetter(Screen.prototype, name, screen);
    override(screen, name, function () {
      return device ? (name.indexOf('idth') >= 0 ? device.w : device.h) : real();
    });
  });
  var orientation = new EventTarget();
  orientation.onchange = null;
  orientation.addEventListener('change', function (e) {
    if (typeof orientation.onchange === 'function') orientation.onchange.call(orientation, e);
  });
  var realOrientation = nativeGetter(Screen.prototype, 'orientation', screen);
  // (one object all along, as a device has: a script that listens while the view is Fill still
  // hears the turn once a phone is picked; with no device it reports the real screen's)
  override(orientation, 'type', function () {
    return device ? (device.landscape ? 'landscape-primary' : 'portrait-primary') : (realOrientation() || {}).type;
  });
  override(orientation, 'angle', function () {
    return device ? (device.landscape ? 90 : 0) : (realOrientation() || {}).angle;
  });
  orientation.lock = function () {
    return Promise.reject(new DOMException('The canvas can’t lock the orientation', 'NotSupportedError'));
  };
  orientation.unlock = function () {};
  override(screen, 'orientation', function () {
    return orientation;
  });
  var realTouchPoints = nativeGetter(Navigator.prototype, 'maxTouchPoints', navigator);
  override(navigator, 'maxTouchPoints', function () {
    return device && device.touch ? 5 : realTouchPoints();
  });
  function touchGlobals() {
    if (device && device.touch) {
      if (!('ontouchstart' in window)) window.ontouchstart = null;
      override(window, 'orientation', function () {
        return device && device.landscape ? 90 : 0;
      });
    } else {
      try {
        delete window.ontouchstart;
        delete window.orientation;
      } catch (e) {
        // left as is
      }
    }
  }

  // The fingertip: a see-through gray disc with a white ring outside a dark one, so it shows on a
  // light page, a dark one or a photo
  var CURSOR =
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='32' height='32'%3E" +
    "%3Ccircle cx='16' cy='16' r='13' fill='rgba(128,128,128,0.32)' stroke='rgba(255,255,255,0.95)' stroke-width='2.5'/%3E" +
    "%3Ccircle cx='16' cy='16' r='11.25' fill='none' stroke='rgba(0,0,0,0.7)' stroke-width='1.5'/%3E" +
    "%3C/svg%3E\") 16 16, auto";
  var touchStyle = document.createElement('style');
  touchStyle.id = 'kb-touch';
  function touchLook() {
    touchStyle.textContent =
      device && device.touch
        ? 'html, html *, html *::before, html *::after { cursor: ' + CURSOR + ' !important; }' +
          ' html, html * { scrollbar-width: none !important; } ::-webkit-scrollbar { display: none !important; }' +
          ' html { -webkit-tap-highlight-color: transparent; }'
        : '';
    if (!touchStyle.parentNode) (document.head || document.documentElement).appendChild(touchStyle);
  }

  function setDevice(next) {
    var turned = device && next && device.landscape !== next.landscape;
    device = next;
    safeArea();
    touchGlobals();
    touchLook();
    applyScheme();
    // the bars take the colors of the new layout at once, not at the next look
    requestAnimationFrame(function () {
      requestAnimationFrame(reportPage);
    });
    if (turned) {
      // after the canvas has its new size (the page resizes the iframe in the same moment)
      requestAnimationFrame(function () {
        orientation.dispatchEvent(new Event('change'));
        window.dispatchEvent(new Event('orientationchange'));
      });
    }
  }
  touchGlobals();
  touchLook();

  // dragging pans, as a finger does: the box under the pointer that can still scroll that way, else
  // the page; a flick carries on and slows down. What a finger can't scroll, a drag can't either: a
  // page locked behind a menu (overflow: hidden), or an element's touch-action. A slider, a list and
  // the field being typed in keep the mouse.
  var drag = null;
  var lastDown = -1000;
  var fling = 0;
  var swallowClick = false;
  // no text is selected while a finger is down (Firefox would also scroll the page to select more)
  var noSelect = document.createElement('style');
  noSelect.id = 'kb-pan';
  noSelect.media = 'not all'; // (off; its place in the page never changes, so nothing is looked at again)
  noSelect.textContent = 'html, html * { -webkit-user-select: none !important; user-select: none !important; }';
  function rootScroller() {
    return document.scrollingElement || document.documentElement;
  }
  /** What the box's CSS lets a finger do along x or y. The page's own comes from <html>, else from <body>. */
  function overflowOf(el, across) {
    var s = getComputedStyle(el);
    var v = across ? s.overflowX : s.overflowY;
    if (el !== rootScroller()) return /auto|scroll/.test(v);
    if (s.overflowX === 'visible' && s.overflowY === 'visible' && document.body) {
      s = getComputedStyle(document.body);
      v = across ? s.overflowX : s.overflowY;
    }
    return !/hidden|clip/.test(v);
  }
  /** Whether it scrolls along x or y; with `way`, whether there's any left that way. */
  function canScroll(el, across, way) {
    var max = across ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
    if (max <= 1 || !overflowOf(el, across)) return false;
    var now = across ? el.scrollLeft : el.scrollTop;
    return !way || (way > 0 ? now < max - 1 : now > 1);
  }
  /** The box a finger moving this way scrolls, or null. */
  function scrollerFor(el, across, way) {
    var root = rootScroller();
    for (var n = el; n && n.nodeType === 1 && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      var s = getComputedStyle(n);
      if (!/^(auto|manipulation)$/.test(s.touchAction || 'auto') && s.touchAction.indexOf(across ? 'pan-x' : 'pan-y') < 0) return null;
      if (!canScroll(n, across, 0)) continue;
      // (at its end, the one around it goes on, unless it keeps the scroll to itself)
      if (canScroll(n, across, way) || (across ? s.overscrollBehaviorX : s.overscrollBehaviorY) !== 'auto') return n;
    }
    return canScroll(root, across, 0) ? root : null;
  }
  /** The browser's own scrollTo: a React Native ScrollView has another by that name, for { x, y }. */
  function scrollBox(el, to) {
    Element.prototype.scrollTo.call(el, to);
  }
  /** Moves the pan by this much. It keeps the exact spot: a scroll position rounds, and a slow drag would fall behind. */
  function panBy(pan, by) {
    var el = pan.el;
    var now = pan.across ? el.scrollLeft : el.scrollTop;
    if (pan.at === undefined || Math.abs(pan.at - now) > 2) pan.at = now;
    var max = pan.across ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
    var next = Math.max(0, Math.min(max, pan.at + by));
    var moved = next !== pan.at;
    pan.at = next;
    scrollBox(el, pan.across ? { left: next, behavior: 'instant' } : { top: next, behavior: 'instant' });
    return moved;
  }
  function startPan(el) {
    // scroll snapping would snap every step of the drag back: off while the finger is down
    var snap = getComputedStyle(el).scrollSnapType;
    if (snap && snap !== 'none') {
      el.__kbSnap = el.style.scrollSnapType;
      el.style.scrollSnapType = 'none';
    }
  }
  function snapOn(el) {
    // (not while a finger holds it again: that pan puts snapping back when it ends)
    if (el.__kbSnap === undefined || (drag && drag.el === el)) return;
    el.style.scrollSnapType = el.__kbSnap;
    delete el.__kbSnap;
  }
  // A snapping box glides to an item when let go (the next one after a flick, else the nearest),
  // then snapping comes back on; turning it straight back on makes the browser jump.
  // lib/dragScroll.ts does the same for a mouse.
  function settle(el, across, way) {
    var box = el.getBoundingClientRect();
    var size = across ? el.clientWidth : el.clientHeight;
    var max = across ? el.scrollWidth - el.clientWidth : el.scrollHeight - el.clientHeight;
    var now = across ? el.scrollLeft : el.scrollTop;
    var stops = [];
    for (var i = 0; i < el.children.length; i++) {
      var item = el.children[i];
      var aligns = getComputedStyle(item).scrollSnapAlign.split(' ');
      var align = across ? aligns[aligns.length - 1] : aligns[0];
      if (!align || align === 'none') continue;
      var ib = item.getBoundingClientRect();
      var start = across ? ib.left - box.left - el.clientLeft + el.scrollLeft : ib.top - box.top - el.clientTop + el.scrollTop;
      var length = across ? ib.width : ib.height;
      var stop = align === 'center' ? start + length / 2 - size / 2 : align === 'end' ? start + length - size : start;
      stops.push(Math.max(0, Math.min(max, stop)));
    }
    var ahead = stops.filter(function (s) {
      return way > 0 ? s > now + 1 : way < 0 ? s < now - 1 : false;
    });
    var pool = ahead.length ? ahead : stops;
    if (!pool.length) return snapOn(el);
    var target = pool.reduce(function (a, b) {
      return Math.abs(b - now) < Math.abs(a - now) ? b : a;
    });
    if (Math.abs(target - now) < 1) return snapOn(el);
    scrollBox(el, across ? { left: target, behavior: 'smooth' } : { top: target, behavior: 'smooth' });
    var done = false;
    function finish() {
      if (done) return;
      done = true;
      el.removeEventListener('scrollend', finish);
      snapOn(el);
    }
    el.addEventListener('scrollend', finish);
    setTimeout(finish, 900);
  }
  function keepsMouse(el) {
    if (!el.closest) return false;
    if (el.closest('select, input[type="range"], input[type="color"]')) return true;
    var field = el.closest('input, textarea, [contenteditable=""], [contenteditable="true"]');
    return !!field && field === document.activeElement;
  }
  /** A press that may become a drag. The inspector calls it too: it keeps the page's own presses to itself. */
  function press(e) {
    cancelAnimationFrame(fling);
    if (!device || !device.touch || e.button !== 0 || e.pointerType !== 'mouse') return;
    if (!inspecting && keepsMouse(e.target)) return;
    // (a double click still selects a word)
    var again = performance.now() - lastDown < 400;
    lastDown = performance.now();
    if (!again) {
      if (!noSelect.isConnected) (document.head || document.documentElement).appendChild(noSelect);
      noSelect.media = 'all';
      var sel = window.getSelection && window.getSelection();
      if (sel) sel.removeAllRanges();
    }
    drag = { x0: e.clientX, y0: e.clientY, last: 0, moved: false, across: false, el: null, at: undefined, target: e.target, trail: [] };
  }
  document.addEventListener('pointerdown', press, true);
  document.addEventListener(
    'pointermove',
    function (e) {
      if (!drag) return;
      if (!(e.buttons & 1)) {
        letGo(false);
        return;
      }
      var now = performance.now();
      if (!drag.moved) {
        var dx = drag.x0 - e.clientX;
        var dy = drag.y0 - e.clientY;
        if (Math.abs(dx) + Math.abs(dy) < 6) return;
        drag.moved = true;
        // the way it starts is the way it scrolls, as on a phone: no sideways drift
        drag.across = Math.abs(dx) > Math.abs(dy);
        drag.last = drag.across ? drag.x0 : drag.y0;
        drag.el = scrollerFor(drag.target, drag.across, drag.across ? dx : dy);
        if (drag.el) startPan(drag.el);
      }
      if (!drag.el) return;
      var at = drag.across ? e.clientX : e.clientY;
      panBy(drag, drag.last - at);
      drag.last = at;
      drag.trail.push({ t: now, at: at });
      while (drag.trail.length > 2 && now - drag.trail[0].t > 100) drag.trail.shift();
      e.preventDefault();
    },
    true,
  );
  /** The finger is up (or the browser took the pointer away: no flick then). */
  function letGo(flick) {
    var d = drag;
    drag = null;
    noSelect.media = 'not all';
    if (!d || !d.moved) return;
    // a pan isn't a tap: the click that follows the release doesn't happen
    swallowClick = true;
    setTimeout(function () {
      swallowClick = false;
    }, 0);
    if (!d.el) return;
    // the flick's speed: over the last tenth of a second, 0 when held still before letting go
    var first = d.trail[0];
    var end = d.trail[d.trail.length - 1];
    var v = flick && end !== first && performance.now() - end.t < 80 ? (first.at - end.at) / Math.max(16, end.t - first.t) : 0;
    if (d.el.__kbSnap !== undefined) {
      // a snapping box: a flick goes on to the next item that way, a slow release to the nearest
      settle(d.el, d.across, Math.abs(v) > 0.2 ? (v > 0 ? 1 : -1) : 0);
      return;
    }
    var last = performance.now();
    (function step(now) {
      var dt = Math.max(0, Math.min(32, now - last));
      last = now;
      v *= Math.pow(0.95, dt / 16);
      if (Math.abs(v) < 0.02 || (dt && !panBy(d, v * dt))) return;
      fling = requestAnimationFrame(step);
    })(last);
  }
  document.addEventListener(
    'pointerup',
    function () {
      if (drag) letGo(true);
    },
    true,
  );
  document.addEventListener(
    'pointercancel',
    function () {
      if (drag) letGo(false);
    },
    true,
  );
  document.addEventListener(
    'wheel',
    function () {
      cancelAnimationFrame(fling);
    },
    { capture: true, passive: true },
  );
  document.addEventListener(
    'click',
    function (e) {
      if (!swallowClick) return;
      swallowClick = false;
      e.preventDefault();
      e.stopPropagation();
    },
    true,
  );
  document.addEventListener(
    'dragstart',
    function (e) {
      // a link or a picture under the finger pans the page, as on a phone, instead of being dragged out
      if (device && device.touch) e.preventDefault();
    },
    true,
  );

  // --- inspector: hover shows the box model, click selects ----------------------
  // An element is addressed by its trail from <body>: at each level its tag
  // and which one of that tag it is among its siblings ({tag:'div', n:1} is
  // the second div). The page maps the same trail onto the source, so a click
  // here can find the tag in the editor, and the cursor there can find the
  // element here. Elements the script made have no place in the source.
  // a canvas that reloads while inspecting starts out inspecting (no gap where a click falls through)
  var inspecting = me.hasAttribute('data-inspect');
  var hovered = null;
  var selected = null;
  var selectedTrail = null; // to find it again if the page replaces it
  var highlighted = null;
  var pointed = null; // the element pointed at in the panel's tree, or just picked there or by a finger
  var pointedTimer = 0;
  // element -> { order: its classes as written, off: the ones switched off here }
  var toggles = new Map();

  var host = document.createElement('kb-inspector');
  host.style.cssText = 'all: initial; position: fixed; inset: 0; pointer-events: none; z-index: 2147483647;';
  var shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML =
    '<style>' +
    '.b{position:fixed;box-sizing:border-box;display:none}' +
    // the box model, tinted lightly (the page stays readable under it); the content box outlined
    '.m{background:rgba(246,178,107,.12)}.bd{background:rgba(255,229,153,.18)}.p{background:rgba(147,196,125,.14)}' +
    '.c{background:rgba(111,168,220,.12);outline:1px solid rgba(111,168,220,.8);outline-offset:-1px}' +
    '.sel{outline:2px solid #c7a25d;outline-offset:-1px}.hl{outline:2px dashed #c7a25d;outline-offset:-1px;background:rgba(199,162,93,.08)}' +
    '.l{position:fixed;display:none;font:500 11px/1.4 ui-monospace,SFMono-Regular,Menlo,monospace;background:#1a2125;color:#ece6d8;border:1px solid #33424a;' +
    'border-radius:6px;padding:3px 7px;white-space:nowrap;max-width:min(90vw,420px);overflow:hidden;text-overflow:ellipsis;box-shadow:0 4px 14px rgba(0,0,0,.3)}' +
    '.l b{color:#e5a07e;font-weight:600}.l i{color:#8fc7d9;font-style:normal}.l s{color:#7f9198;text-decoration:none;margin-left:6px}' +
    '</style>' +
    '<div class="b m"></div><div class="b bd"></div><div class="b p"></div><div class="b c"></div><div class="b sel"></div><div class="b hl"></div><div class="l"></div>';
  var boxes = shadow.querySelectorAll('.b');
  var label = shadow.querySelector('.l');
  document.documentElement.appendChild(host);
  if (inspecting) document.documentElement.style.cursor = 'crosshair';

  function px(v) {
    return parseFloat(v) || 0;
  }
  function place(div, x, y, w, h) {
    div.style.display = w > 0 && h > 0 ? 'block' : 'none';
    div.style.left = x + 'px';
    div.style.top = y + 'px';
    div.style.width = Math.max(0, w) + 'px';
    div.style.height = Math.max(0, h) + 'px';
  }
  function boxModel(el) {
    var s = getComputedStyle(el);
    var side = function (prefix, suffix) {
      return { t: px(s[prefix + 'Top' + suffix]), r: px(s[prefix + 'Right' + suffix]), b: px(s[prefix + 'Bottom' + suffix]), l: px(s[prefix + 'Left' + suffix]) };
    };
    return { margin: side('margin', ''), border: side('border', 'Width'), padding: side('padding', '') };
  }
  // A React Native element is drawn as a <div> with styles; nativeModule.ts leaves its name (View,
  // Text) and its className on it as data, so it can be picked and edited like any other.
  function tagOf(el) {
    return el.getAttribute('data-kbname') || el.tagName.toLowerCase();
  }
  function describe(el) {
    var cls = classList(el);
    return tagOf(el) + (el.id ? '#' + el.id : '') + (cls.length ? '.' + cls.slice(0, 3).join('.') + (cls.length > 3 ? '…' : '') : '');
  }
  function drawHover(el) {
    var m = boxes[0], bd = boxes[1], p = boxes[2], c = boxes[3];
    if (!el) {
      [m, bd, p, c].forEach(function (d) { d.style.display = 'none'; });
      label.style.display = 'none';
      return;
    }
    var r = el.getBoundingClientRect();
    var bm = boxModel(el);
    place(m, r.left - bm.margin.l, r.top - bm.margin.t, r.width + bm.margin.l + bm.margin.r, r.height + bm.margin.t + bm.margin.b);
    place(bd, r.left, r.top, r.width, r.height);
    place(p, r.left + bm.border.l, r.top + bm.border.t, r.width - bm.border.l - bm.border.r, r.height - bm.border.t - bm.border.b);
    place(c, r.left + bm.border.l + bm.padding.l, r.top + bm.border.t + bm.padding.t,
      r.width - bm.border.l - bm.border.r - bm.padding.l - bm.padding.r, r.height - bm.border.t - bm.border.b - bm.padding.t - bm.padding.b);
    var name = describe(el);
    var dot = name.search(/[#.]/);
    label.innerHTML = '';
    var tag = document.createElement('b');
    tag.textContent = dot < 0 ? name : name.slice(0, dot);
    label.appendChild(tag);
    if (dot >= 0) {
      var rest = document.createElement('i');
      rest.textContent = name.slice(dot);
      label.appendChild(rest);
    }
    var size = document.createElement('s');
    size.textContent = Math.round(r.width * 100) / 100 + ' × ' + Math.round(r.height * 100) / 100;
    label.appendChild(size);
    label.style.display = 'block';
    var top = r.top - bm.margin.t - 26;
    label.style.top = (top < 4 ? r.bottom + bm.margin.b + 6 : top) + 'px';
    label.style.left = Math.max(4, Math.min(r.left, innerWidth - label.offsetWidth - 4)) + 'px';
  }
  function drawOutline(div, el) {
    if (!el || !el.isConnected) {
      div.style.display = 'none';
      return;
    }
    var r = el.getBoundingClientRect();
    place(div, r.left, r.top, r.width, r.height);
  }
  // Keep the boxes on their elements through scrolling, resizing and
  // transitions. When nothing is left to show, clear them once (a stopped
  // loop would leave the last boxes drawn).
  var drawn = false;
  (function loop() {
    if (selected && !selected.isConnected) {
      // the page replaced it (a re-render) or the script removed it
      var again = selectedTrail ? byTrail(selectedTrail) : null;
      if (again) select(again);
      else {
        selected = null;
        selectedTrail = null;
        post({ type: 'inspect-lost' });
      }
    }
    if (hovered && !hovered.isConnected) hovered = null;
    if (highlighted && !highlighted.isConnected) highlighted = null;
    if (pointed && !pointed.isConnected) pointed = null;
    if (inspecting || selected || highlighted || drawn) {
      drawHover(inspecting ? hovered || pointed : null);
      drawOutline(boxes[4], selected);
      drawOutline(boxes[5], highlighted && highlighted !== selected ? highlighted : null);
      drawn = !!(inspecting || selected || highlighted);
    }
    requestAnimationFrame(loop);
  })();

  function classList(el) {
    // (a React Native className is kept as it's written: its groups, sm:(text-xl leading-7), as their classes)
    var text = el.getAttribute(el.hasAttribute('data-kbclass') ? 'data-kbclass' : 'class') || '';
    // (react-native-web's own names, css-g5y9jx and r-flex-13awgt0, are nobody's classes)
    var web = document.getElementById('react-native-stylesheet');
    return __kbFlatClasses(text).trim().split(/\s+/).filter(function (c) { return c && !(web && /^(css|r)-[\w-]+$/.test(c)); });
  }
  /** The element's classes in written order, the switched-off ones in their place. */
  function classesOf(el) {
    var now = classList(el);
    var rec = toggles.get(el);
    if (!rec) return { classes: now, off: [] };
    var order = rec.order.filter(function (c) { return now.indexOf(c) >= 0 || rec.off.has(c); });
    now.forEach(function (c) { if (order.indexOf(c) < 0) order.push(c); });
    rec.order = order;
    return { classes: order, off: Array.from(rec.off) };
  }
  /** After the page re-renders an element's classes from the code, switch the same ones off again. */
  function reapplyToggles() {
    toggles.forEach(function (rec, el) {
      if (!el.isConnected) {
        toggles.delete(el);
        return;
      }
      var written = classList(el);
      rec.order = written.slice();
      rec.off.forEach(function (c) {
        if (written.indexOf(c) < 0) rec.off.delete(c); // gone from the code: nothing to switch off
        else el.classList.remove(c);
      });
      if (!rec.off.size) toggles.delete(el);
    });
  }

  function trailOf(el) {
    var trail = [];
    for (var node = el; node && node !== document.body; node = node.parentElement) {
      var parentEl = node.parentElement;
      if (!parentEl) return null; // outside <body>
      var tag = node.tagName.toLowerCase();
      var n = 0;
      for (var sib = parentEl.firstElementChild; sib && sib !== node; sib = sib.nextElementSibling) if (sib.tagName === node.tagName) n++;
      trail.unshift({ tag: tag, n: n });
    }
    return node === document.body ? trail : null;
  }
  function byTrail(trail) {
    var node = document.body;
    for (var i = 0; node && i < trail.length; i++) {
      var step = trail[i];
      // the parser adds <tbody> around table rows the source wrote straight into <table>
      if (node.tagName === 'TABLE' && step.tag === 'tr' && !node.querySelector(':scope > tr')) node = node.querySelector(':scope > tbody') || node;
      var k = -1;
      var found = null;
      for (var c = node.firstElementChild; c; c = c.nextElementSibling) {
        if (c.tagName.toLowerCase() === step.tag && ++k === step.n) {
          found = c;
          break;
        }
      }
      node = found;
    }
    return node && node !== document.body ? node : null;
  }

  var SHOWN_STYLES = ['display', 'position', 'width', 'height', 'margin', 'padding', 'gap', 'flex-direction', 'justify-content', 'align-items',
    'grid-template-columns', 'color', 'background-color', 'background-image', 'font-family', 'font-size', 'font-weight', 'line-height',
    'letter-spacing', 'text-align', 'border-radius', 'border-width', 'border-color', 'box-shadow', 'opacity', 'transform', 'filter', 'z-index', 'overflow', 'transition'];

  function textOf(el) {
    return (el.textContent || '').trim().slice(0, 80);
  }
  function info(el) {
    var s = getComputedStyle(el);
    var r = el.getBoundingClientRect();
    var styles = {};
    SHOWN_STYLES.forEach(function (prop) {
      styles[prop] = s.getPropertyValue(prop);
    });
    var ancestors = [];
    for (var a = el.parentElement; a && a !== document.documentElement; a = a.parentElement) ancestors.unshift({ name: describe(a), trail: a === document.body ? [] : trailOf(a) });
    var cls = classesOf(el);
    return {
      trail: trailOf(el),
      node: nodeId(el),
      tag: tagOf(el),
      native: el.hasAttribute('data-kbclass'),
      id: el.id || '',
      classes: cls.classes,
      off: cls.off,
      width: Math.round(r.width * 100) / 100,
      height: Math.round(r.height * 100) / 100,
      box: boxModel(el),
      styles: styles,
      ancestors: ancestors,
      children: el.children.length,
      text: textOf(el),
    };
  }
  function select(el) {
    selected = el;
    selectedTrail = el ? trailOf(el) : null;
    post(el ? Object.assign({ type: 'inspect-select' }, info(el)) : { type: 'inspect-select', trail: null });
  }

  /** Shows an element's box model and name; `brief`: for a moment, as a finger has nothing to point with. */
  function point(el, brief) {
    clearTimeout(pointedTimer);
    hovered = null;
    pointed = el;
    if (el && brief) pointedTimer = setTimeout(function () { pointed = null; }, 1800);
  }

  // The panel's tree of the page's elements. Each has a number here, to be picked or pointed at by.
  var nodeIds = new WeakMap();
  var nodeRefs = new Map();
  var TREE_MOST = 4000;
  var NOT_IN_TREE = /^(script|style|link|meta|template|noscript)$/i;
  function nodeId(el) {
    var id = nodeIds.get(el);
    if (!id) {
      id = nodeRefs.size + 1;
      nodeIds.set(el, id);
      nodeRefs.set(id, new WeakRef(el));
    }
    return id;
  }
  function byId(id) {
    var ref = nodeRefs.get(id);
    var el = ref && ref.deref();
    return el && el.isConnected ? el : null;
  }
  function pageTree() {
    // (a React Native page: its own elements only, not the ones react-native-web puts around them)
    var native = !!document.querySelector('[data-kbname]');
    var left = TREE_MOST;
    function kids(el) {
      var list = [];
      for (var c = el.firstElementChild; c && left > 0; c = c.nextElementSibling) {
        if (c === host || NOT_IN_TREE.test(c.tagName)) continue;
        if (native && !c.hasAttribute('data-kbname') && c.tagName.toLowerCase() !== 'svg') list = list.concat(kids(c));
        else list.push(node(c));
      }
      return list;
    }
    function node(el) {
      left--;
      var inside = native && el.tagName.toLowerCase() === 'svg' ? [] : kids(el);
      return { id: nodeId(el), tag: tagOf(el), name: el.id || '', classes: classList(el).join(' ').slice(0, 2000), text: inside.length ? '' : (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 500), kids: inside };
    }
    return document.body ? node(document.body) : null;
  }
  var treeSent = '';
  var treeTimer = 0;
  function sendTree() {
    treeTimer = 0;
    if (!inspecting) return;
    var root = pageTree();
    var text = JSON.stringify(root);
    if (text === treeSent) return;
    treeSent = text;
    post({ type: 'inspect-tree', root: root });
  }
  var treeWatch = new MutationObserver(function () {
    // (not put off by the next change: a page that never stops changing still gets its tree)
    if (!treeTimer) treeTimer = setTimeout(sendTree, 300);
  });
  function watchTree() {
    treeWatch.disconnect();
    if (!inspecting) return;
    treeSent = '';
    treeWatch.observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['class', 'id', 'data-kbclass', 'data-kbname'] });
    if (!treeTimer) treeTimer = setTimeout(sendTree, 0);
  }
  if (inspecting) watchTree();

  function targetOf(e) {
    var t = e.target;
    if (!t || t.nodeType !== 1 || t === document.documentElement || t === host) return null;
    return t.closest('[data-kbclass]') || t;
  }
  // while inspecting, the page itself gets no clicks: they select instead. A drag still scrolls a
  // phone or a tablet, and selects nothing
  ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu'].forEach(function (type) {
    window.addEventListener(type, function (e) {
      if (!inspecting) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (type === 'pointerdown') press(e);
      else if (type === 'pointerup' && drag) letGo(true);
      else if (type === 'click') {
        if (swallowClick) {
          swallowClick = false;
          return;
        }
        var t = targetOf(e);
        if (t && t !== document.body) {
          select(t);
          if (e.pointerType === 'touch') point(t, true);
        }
      }
    }, true);
  });
  window.addEventListener('pointermove', function (e) {
    // (nothing is lit while the page moves under a drag)
    // (a finger doesn't point: what it picks is shown for a moment, point())
    if (e.pointerType === 'touch') return;
    if (inspecting) hovered = (drag && drag.moved) || targetOf(e) === document.body ? null : targetOf(e);
  }, true);
  document.addEventListener('pointerleave', function () {
    hovered = null;
  });
  window.addEventListener('keydown', function (e) {
    if (inspecting && e.key === 'Escape') post({ type: 'inspect-exit' });
  }, true);

  // --- console input: run a line of JavaScript in the page ----------------------
  function evaluate(code) {
    var result;
    try {
      result = (0, eval)(code); // global scope, like a devtools console
    } catch (err) {
      post({ type: 'console', level: 'error', text: (err && err.name ? err.name + ': ' + err.message : String(err)) });
      return;
    }
    if (result && typeof result.then === 'function') {
      result.then(
        function (v) { post({ type: 'console', level: 'result', text: 'Promise → ' + show(v, 1) }); },
        function (err) { post({ type: 'console', level: 'error', text: 'Promise rejected: ' + (err && err.message ? err.message : show(err, 0)) }); },
      );
      return;
    }
    post({ type: 'console', level: 'result', text: show(result, 1) });
  }

  window.addEventListener('message', function (e) {
    if (e.source !== parent) return;
    var d = e.data;
    if (!d || d.kb !== TAG) return;
    if (d.type === 'css') setCss(d.css);
    else if (d.type === 'html') {
      if (typeof d.css === 'string') setCss(d.css);
      morph(d.html);
      reapplyToggles();
      applyScheme(); // the reader's inline <style>s may be new
    } else if (d.type === 'device') {
      // the device view changed: Fill or Desktop (null or no touch), a phone or tablet, rotated
      setDevice(d.device || null);
    } else if (d.type === 'dark') {
      // Only a change of the moon button: the page also gets the button's state when it's ready
      // (in case it changed while loading), and that mustn't undo a mode the page's own script
      // chose meanwhile (Kbach.setMode('dark') in an HTML page, setGlobalThemeMode in React).
      if (!!d.on === previewDark) return;
      previewDark = !!d.on;
      // the class and data-theme for darkMode 'class' and 'attribute'; the
      // prefers-color-scheme rules for 'media' (applyScheme)
      document.documentElement.classList.toggle('dark', !!d.on);
      if (d.on) document.documentElement.setAttribute('data-theme', 'dark');
      else document.documentElement.removeAttribute('data-theme');
      applyScheme();
      // Kbach's dark mode store follows: kbach-react's in React mode (kbachModule.ts listens),
      // the CDN script's in an HTML page (window.Kbach). Its saved mode too, for a script that
      // hasn't loaded yet (canvas-storage.js set the first one).
      window.dispatchEvent(new CustomEvent('kbach-preview-dark', { detail: !!d.on }));
      try {
        window.localStorage.setItem('kbach-theme', d.on ? 'dark' : 'light');
      } catch (e) {
        // no storage
      }
      if (window.Kbach && typeof window.Kbach.setMode === 'function') window.Kbach.setMode(d.on ? 'dark' : 'light');
    }
    else if (d.type === 'inspect') {
      inspecting = !!d.on;
      document.documentElement.style.cursor = inspecting ? 'crosshair' : '';
      if (!inspecting) hovered = pointed = null;
      watchTree();
    } else if (d.type === 'inspect-node') {
      // picked in the panel's tree: into view, and shown for a moment
      var picked = byId(d.id);
      if (!picked) return sendTree();
      var at = picked.getBoundingClientRect();
      if (at.bottom < 0 || at.top > innerHeight || at.right < 0 || at.left > innerWidth) picked.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' });
      select(picked);
      point(picked, true);
    } else if (d.type === 'point-node') {
      point(d.id ? byId(d.id) : null);
    } else if (d.type === 'inspect-trail') {
      // (re)select by trail: after the page changed, or from the breadcrumb
      var el = d.trail ? byTrail(d.trail) : null;
      if (d.trail && !el) post({ type: 'inspect-lost' });
      else select(el);
    } else if (d.type === 'set-classes' && selected && selected.hasAttribute('data-kbclass')) {
      // a React Native element: its classes became styles, so it's drawn again with the new ones
      // (nativeModule.ts, __Live)
      var had = selected.getAttribute('data-kbclass');
      var ids = Array.from(document.querySelectorAll('[data-kbid]'))
        .filter(function (el) { return el.getAttribute('data-kbclass') === had && (!d.text || textOf(el) === d.text); })
        .map(function (el) { return el.getAttribute('data-kbid'); });
      window.dispatchEvent(new CustomEvent('kbach-live-classes', { detail: { ids: ids, from: had, to: d.to, every: !d.text } }));
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          if (selected && selected.isConnected) select(selected);
        });
      });
    } else if (d.type === 'set-classes' && selected) {
      // the Inspect panel changed the element's classes in the code: here too, without running the
      // page again. `all`: a component's className, so every element it drew (with `text`: only
      // those that say this, as the same classes are written for others too).
      var same = selected.getAttribute('class') || '';
      (d.all && same ? Array.from(document.querySelectorAll('[class]')).filter(function (el) { return el.getAttribute('class') === same && (!d.text || textOf(el) === d.text); }) : [selected]).forEach(function (el) {
        d.remove.forEach(function (c) { el.classList.remove(c); });
        d.add.forEach(function (c) { el.classList.add(c); });
      });
      reapplyToggles();
      select(selected);
    } else if (d.type === 'highlight-trail') {
      highlighted = d.trail ? byTrail(d.trail) : null;
      if (highlighted && d.scroll) highlighted.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    } else if (d.type === 'toggle-class' && selected) {
      var rec = toggles.get(selected);
      if (!rec) {
        rec = { order: classList(selected), off: new Set() };
        toggles.set(selected, rec);
      } else classesOf(selected); // the script may have changed its classes since
      if (d.on) {
        rec.off.delete(d.cls);
        // back in its place: rebuild the attribute in the written order
        selected.setAttribute('class', rec.order.filter(function (c) { return !rec.off.has(c); }).join(' '));
      } else {
        rec.off.add(d.cls);
        selected.classList.remove(d.cls);
      }
      select(selected);
    } else if (d.type === 'eval' && typeof d.code === 'string') evaluate(d.code);
    // what React drew into #root, for the switch from React to HTML (convert.ts)
    else if (d.type === 'snapshot') {
      var root = document.getElementById('root');
      post({ type: 'snapshot', html: root ? root.innerHTML : null });
    }
  });

  // --- scroll: the page remembers it, so a re-run lands where the reader was --- The page can grow
  // after it opens (fonts and images load, and the CDN script styles it once its engine is ready).
  // So the spot is set again at each of those, and the clamped scroll of a shorter page isn't
  // reported meanwhile. The reader's own scrolling ends it at once.
  var restoreTo = (me.getAttribute('data-scroll') || '').split(',').map(Number);
  var restoring = restoreTo.length === 2 && !!(restoreTo[0] || restoreTo[1]);
  var waitsFor = 1 + (window.Kbach && window.Kbach.ready ? 1 : 0); // load, and the CDN script
  var scrollPending = false;
  function reportScroll() {
    post({ type: 'scroll', x: scrollX, y: scrollY });
  }
  function stopRestoring() {
    if (!restoring) return;
    restoring = false;
    reportScroll();
  }
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (type) {
    window.addEventListener(type, stopRestoring, { passive: true, capture: true });
  });
  window.addEventListener('scroll', function () {
    if (restoring || scrollPending) return;
    scrollPending = true;
    requestAnimationFrame(function () {
      scrollPending = false;
      reportScroll();
    });
  }, { passive: true });
  function restoreScroll() {
    // instant: a page with scroll-smooth would otherwise glide there from the top on every re-run
    if (restoring) window.scrollTo({ left: restoreTo[0], top: restoreTo[1], behavior: 'instant' });
  }
  /** One of the things the page waits for is done: the spot again, and the end once all are. */
  function grown() {
    restoreScroll();
    if (--waitsFor <= 0) stopRestoring();
  }

  document.addEventListener('DOMContentLoaded', function () {
    new MutationObserver(schedule).observe(document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    flattenGroups();
    collect();
    restoreScroll();
    applyScheme();
    post({ type: 'ready' });
    reportPage();
    // (lookFor below follows a scroll or a fade; this one is for the rest)
    setInterval(reportPage, 400);
  });

  // --- for the device drawn around the canvas: the page's title, and the color along each of its
  // edges, which the phone's status bar, home bar and sides take on ------------------------------
  // The color is what's seen there: see-through layers (a blurred header, a menu's backdrop) mixed
  // over what's under them, and a linear gradient's color at that spot. A picture isn't read.
  var lastPage = '';
  var paint = null;
  var colors = {};
  /** Any CSS color (rgb, oklch, color-mix…) as [r, g, b, alpha], alpha 0 to 1. */
  function rgbaOf(color) {
    if (colors[color]) return colors[color];
    var m = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+)(%?))?\s*\)$/.exec(color);
    if (m) return (colors[color] = [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : m[5] ? m[4] / 100 : +m[4]]);
    if (!paint) {
      var c = document.createElement('canvas');
      c.width = c.height = 1;
      paint = c.getContext('2d', { willReadFrequently: true });
    }
    if (!paint) return [0, 0, 0, 0];
    paint.clearRect(0, 0, 1, 1);
    paint.fillStyle = 'rgba(0,0,0,0)';
    paint.fillStyle = color;
    paint.fillRect(0, 0, 1, 1);
    var d = paint.getImageData(0, 0, 1, 1).data;
    return (colors[color] = [d[0], d[1], d[2], d[3] / 255]);
  }
  function splitCommas(text) {
    var out = [];
    var depth = 0;
    var from = 0;
    for (var i = 0; i < text.length; i++) {
      if (text[i] === '(') depth++;
      else if (text[i] === ')') depth--;
      else if (text[i] === ',' && !depth) {
        out.push(text.slice(from, i).trim());
        from = i + 1;
      }
    }
    out.push(text.slice(from).trim());
    return out;
  }
  /** A linear-gradient()'s color at x, y in its box; null for anything else. */
  function gradientAt(image, box, x, y) {
    var m = /^linear-gradient\((.*)\)$/.exec(image);
    if (!m || splitCommas(image).length > 1) return null;
    var parts = splitCommas(m[1]);
    var angle = Math.PI;
    var way = parts[0].replace(/\s*\bin [a-z0-9-]+( (shorter|longer|increasing|decreasing) hue)?/, '').trim();
    if (/^-?[\d.]+(deg|rad|turn)$/.test(way)) {
      angle = parseFloat(way) * (/deg$/.test(way) ? Math.PI / 180 : /turn$/.test(way) ? 2 * Math.PI : 1);
      parts.shift();
    } else if (/^to /.test(way)) {
      var sx = /right/.test(way) ? 1 : /left/.test(way) ? -1 : 0;
      var sy = /top/.test(way) ? 1 : /bottom/.test(way) ? -1 : 0;
      // (to a corner: the middle line runs through the other two)
      angle = sx && sy ? Math.atan2(sx * box.height, sy * box.width) : Math.atan2(sx, sy);
      parts.shift();
    } else if (way !== parts[0]) parts.shift();
    var ux = Math.sin(angle);
    var uy = -Math.cos(angle);
    var length = Math.abs(box.width * ux) + Math.abs(box.height * uy);
    if (!length) return null;
    var at = 0.5 + ((x - box.left - box.width / 2) * ux + (y - box.top - box.height / 2) * uy) / length;
    var stops = [];
    for (var i = 0; i < parts.length; i++) {
      var p = /^(.*?)((?:\s+-?[\d.]+(?:%|px))*)$/.exec(parts[i]);
      if (!p[1]) return null; // (a hint between two colors, or calc(): not read)
      var places = p[2].trim() ? p[2].trim().split(/\s+/) : [''];
      for (var j = 0; j < places.length; j++) {
        var n = parseFloat(places[j]);
        stops.push({ c: rgbaOf(p[1]), at: places[j] ? (/%$/.test(places[j]) ? n / 100 : n / length) : i === 0 ? 0 : i === parts.length - 1 ? 1 : null });
      }
    }
    for (var a = 1; a < stops.length; a++) {
      if (stops[a].at !== null) continue;
      var b = a;
      while (stops[b].at === null) b++;
      stops[a].at = stops[a - 1].at + (stops[b].at - stops[a - 1].at) / (b - a + 1);
    }
    if (at <= stops[0].at) return stops[0].c;
    for (var k = 1; k < stops.length; k++) {
      if (at > stops[k].at) continue;
      var t = (at - stops[k - 1].at) / (stops[k].at - stops[k - 1].at || 1);
      var from = stops[k - 1].c;
      var to = stops[k].c;
      var alpha = from[3] + (to[3] - from[3]) * t;
      return [0, 1, 2].map(function (q) {
        return alpha ? (from[q] * from[3] * (1 - t) + to[q] * to[3] * t) / alpha : 0;
      }).concat(alpha);
    }
    return stops[stops.length - 1].c;
  }
  /** `top` over `under` (both [r, g, b, alpha]). */
  function over(top, under) {
    var a = top[3] + under[3] * (1 - top[3]);
    return a ? [0, 1, 2].map(function (q) {
      return (top[q] * top[3] + under[q] * under[3] * (1 - top[3])) / a;
    }).concat(a) : [0, 0, 0, 0];
  }
  function layerOf(el, x, y) {
    var s = getComputedStyle(el);
    var c = rgbaOf(s.backgroundColor);
    if (s.backgroundImage !== 'none' && s.backgroundClip !== 'text') {
      var g = gradientAt(s.backgroundImage, el.getBoundingClientRect(), x, y);
      if (g) c = over(g, c);
    }
    return c;
  }
  function colorAt(x, y) {
    var seen = [0, 0, 0, 0];
    var list = document.elementsFromPoint(x, y);
    for (var i = 0; i < list.length && seen[3] < 0.99; i++) {
      var c = layerOf(list[i], x, y);
      if (!c[3]) continue;
      // (fading in or out, itself or something around it)
      var shown = c[3];
      for (var n = list[i]; n && n.nodeType === 1; n = n.parentElement) shown *= Number(getComputedStyle(n).opacity);
      seen = over(seen, [c[0], c[1], c[2], shown]);
    }
    if (seen[3] < 0.99) {
      // the page's own background: <html>'s, else <body>'s, else the browser's
      var root = getComputedStyle(document.documentElement);
      var own = rgbaOf(root.backgroundColor);
      if (!own[3]) own = rgbaOf(getComputedStyle(document.body).backgroundColor);
      seen = over(over(seen, own), /dark/.test(root.colorScheme) && !/light/.test(root.colorScheme) ? [18, 18, 18, 1] : [255, 255, 255, 1]);
    }
    return 'rgb(' + Math.round(seen[0]) + ', ' + Math.round(seen[1]) + ', ' + Math.round(seen[2]) + ')';
  }
  /**
   * The color along the page's top or bottom: the one at both its ends, so a header or a section
   * that runs the full width counts and a card crossing the edge doesn't.
   */
  function across(y) {
    var w = window.innerWidth;
    var start = colorAt(1, y);
    if (start === colorAt(w - 2, y)) return start;
    return edge(function (f) { return colorAt(w * f, y); });
  }
  /** The color most of an edge has: a button or a word in the middle of it doesn't count. */
  function edge(place) {
    var count = {};
    var best = '';
    [0.5, 0.3, 0.7, 0.1, 0.9].forEach(function (f) {
      var c = place(f);
      count[c] = (count[c] || 0) + 1;
      if (!best || count[c] > count[best]) best = c;
    });
    return best;
  }
  var lastLook = 0;
  function reportPage() {
    if (!document.body) return;
    lastLook = performance.now();
    var w = window.innerWidth;
    var h = window.innerHeight;
    var page = {
      type: 'page',
      title: document.title,
      top: across(1),
      bottom: across(h - 2),
      left: edge(function (f) { return colorAt(1, h * f); }),
      right: edge(function (f) { return colorAt(w - 2, h * f); }),
      side: colorAt(w - 4, 40),
      clock: colorAt(w * 0.13, 1),
      icons: colorAt(w * 0.86, 1),
    };
    var key = [page.title, page.top, page.bottom, page.left, page.right, page.side, page.clock, page.icons].join('|');
    if (key === lastPage) return;
    lastPage = key;
    post(page);
  }
  // looks again while something moves: a scroll, a menu opening, a fade
  var lookUntil = 0;
  var looking = false;
  function lookFor(ms) {
    if (!device) return;
    lookUntil = Math.max(lookUntil, performance.now() + ms);
    if (looking) return;
    looking = true;
    requestAnimationFrame(function look(now) {
      if (now - lastLook > 60) reportPage();
      if (now < lookUntil) requestAnimationFrame(look);
      else {
        looking = false;
        reportPage();
      }
    });
  }
  document.addEventListener('scroll', function () { lookFor(120); }, { capture: true, passive: true });
  ['click', 'transitionrun', 'transitionend', 'animationstart', 'animationend'].forEach(function (name) {
    document.addEventListener(name, function () { lookFor(400); }, true);
  });
  window.addEventListener('load', grown);

  // --- an HTML page's first CSS (canvas.ts, `first`): the CDN script's own rules take over ------
  // At once when they're in (the same rules, so nothing changes on screen), and also when the
  // script or its engine can't load: the page then looks as it would anywhere else, unstyled.
  function ownCss() {
    var first = document.getElementById('kb-first');
    if (first) first.remove();
  }
  function whenStyled() {
    if (window.Kbach && window.Kbach.ready) window.Kbach.ready.then(ownCss, ownCss);
    else ownCss();
  }
  // (a script tag with defer, or at the end of the body, hasn't run yet)
  if (window.Kbach) whenStyled();
  else window.addEventListener('load', whenStyled);

  if (window.Kbach && window.Kbach.ready) {
    window.Kbach.ready.then(
      function () { requestAnimationFrame(grown); },
      function () { grown(); },
    );
  }
})();
