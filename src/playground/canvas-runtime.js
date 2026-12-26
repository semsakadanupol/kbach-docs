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

  ['log', 'info', 'warn', 'error', 'debug'].forEach(function (level) {
    var original = console[level];
    console[level] = function () {
      var args = Array.prototype.slice.call(arguments);
      post({ type: 'console', level: level === 'debug' ? 'log' : level, text: args.map(function (a) { return show(a, 0); }).join(' ') });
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

  window.addEventListener('error', function (e) {
    var line = e.error && typeof e.error.kbLine === 'number' ? e.error.kbLine : e.lineno ? scriptLine(e.lineno) : null;
    post({ type: 'console', level: 'error', text: e.message || 'Error', line: line });
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    post({ type: 'console', level: 'error', text: 'Unhandled promise rejection: ' + (r && r.message ? r.message : show(r, 0)) });
  });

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
      var err = new RangeError('Stopped the loop on line ' + line + ': it ran for over 2 seconds without a break (an infinite loop?)');
      err.kbLine = line; // thrown from here, but it's the script's line that matters
      throw err;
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
  // An HTML page's CDN script (@kbach/browser) adds its rules later, one by one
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
  //   - a React Native app's safe area: window.__kbSafeArea, with a 'kb-safe-area' event when it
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
  function safeArea() {
    var s = device && device.safe;
    var next = { top: s ? s.t : 0, right: s ? s.r : 0, bottom: s ? s.b : 0, left: s ? s.l : 0 };
    var was = window.__kbSafeArea;
    window.__kbSafeArea = next;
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

  // dragging pans, as a finger does: the box under the pointer that can scroll that way, else
  // the page; a flick carries on and slows down. Fields keep the mouse (text, sliders).
  var drag = null;
  var fling = 0;
  var swallowClick = false;
  function canScroll(el, dx, dy) {
    var s = getComputedStyle(el);
    var y = /(auto|scroll)/.test(s.overflowY) && el.scrollHeight > el.clientHeight + 1;
    var x = /(auto|scroll)/.test(s.overflowX) && el.scrollWidth > el.clientWidth + 1;
    return Math.abs(dy) >= Math.abs(dx) ? y : x;
  }
  function scrollerFor(el, dx, dy) {
    for (var n = el; n && n.nodeType === 1 && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      if (canScroll(n, dx, dy)) return n;
    }
    return document.scrollingElement || document.documentElement;
  }
  function panBy(el, dx, dy) {
    el.scrollBy({ left: dx, top: dy, behavior: 'instant' });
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
    el.scrollTo(across ? { left: target, behavior: 'smooth' } : { top: target, behavior: 'smooth' });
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
  document.addEventListener(
    'pointerdown',
    function (e) {
      cancelAnimationFrame(fling);
      if (!device || !device.touch || inspecting || e.button !== 0 || e.pointerType !== 'mouse') return;
      if (e.target.closest && e.target.closest('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return;
      drag = { x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, t: performance.now(), vx: 0, vy: 0, el: null, target: e.target };
    },
    true,
  );
  document.addEventListener(
    'pointermove',
    function (e) {
      if (!drag) return;
      if (!(e.buttons & 1)) {
        drag = null;
        return;
      }
      if (!drag.el) {
        if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) < 6) return;
        drag.el = scrollerFor(drag.target, drag.x0 - e.clientX, drag.y0 - e.clientY);
        startPan(drag.el);
        var sel = window.getSelection && window.getSelection();
        if (sel) sel.removeAllRanges();
      }
      var dx = drag.x - e.clientX;
      var dy = drag.y - e.clientY;
      panBy(drag.el, dx, dy);
      var now = performance.now();
      var dt = Math.max(8, now - drag.t);
      drag.vx = dx / dt;
      drag.vy = dy / dt;
      drag.t = now;
      drag.x = e.clientX;
      drag.y = e.clientY;
      e.preventDefault();
    },
    true,
  );
  document.addEventListener(
    'pointerup',
    function () {
      if (!drag) return;
      var d = drag;
      drag = null;
      if (!d.el) return;
      // a pan isn't a tap: the click that follows the release doesn't happen
      swallowClick = true;
      setTimeout(function () {
        swallowClick = false;
      }, 0);
      if (d.el.__kbSnap !== undefined) {
        // a snapping box: a flick goes on to the next item that way, a slow release to the nearest
        var across = Math.abs(d.vx) >= Math.abs(d.vy);
        var v = across ? d.vx : d.vy;
        settle(d.el, across, Math.abs(v) > 0.2 && performance.now() - d.t < 80 ? (v > 0 ? 1 : -1) : 0);
        return;
      }
      var vx = d.vx;
      var vy = d.vy;
      if (performance.now() - d.t > 80) return; // held still before letting go: no flick
      var last = performance.now();
      (function step(now) {
        var dt = Math.min(32, now - last || 16);
        last = now;
        vx *= Math.pow(0.95, dt / 16);
        vy *= Math.pow(0.95, dt / 16);
        if (Math.abs(vx) < 0.02 && Math.abs(vy) < 0.02) return;
        panBy(d.el, vx * dt, vy * dt);
        fling = requestAnimationFrame(step);
      })(last);
    },
    true,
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
  function describe(el) {
    var cls = (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean);
    return el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls.length ? '.' + cls.slice(0, 3).join('.') + (cls.length > 3 ? '…' : '') : '');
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
    if (inspecting || selected || highlighted || drawn) {
      drawHover(inspecting ? hovered : null);
      drawOutline(boxes[4], selected);
      drawOutline(boxes[5], highlighted && highlighted !== selected ? highlighted : null);
      drawn = !!(inspecting || selected || highlighted);
    }
    requestAnimationFrame(loop);
  })();

  function classList(el) {
    return (el.getAttribute('class') || '').trim().split(/\s+/).filter(Boolean);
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
      tag: el.tagName.toLowerCase(),
      id: el.id || '',
      classes: cls.classes,
      off: cls.off,
      width: Math.round(r.width * 100) / 100,
      height: Math.round(r.height * 100) / 100,
      box: boxModel(el),
      styles: styles,
      ancestors: ancestors,
      children: el.children.length,
      text: (el.textContent || '').trim().slice(0, 80),
    };
  }
  function select(el) {
    selected = el;
    selectedTrail = el ? trailOf(el) : null;
    post(el ? Object.assign({ type: 'inspect-select' }, info(el)) : { type: 'inspect-select', trail: null });
  }

  function targetOf(e) {
    var t = e.target;
    return t && t.nodeType === 1 && t !== document.documentElement && t !== host ? t : null;
  }
  // while inspecting, the page itself gets no clicks: they select instead
  ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick', 'contextmenu'].forEach(function (type) {
    window.addEventListener(type, function (e) {
      if (!inspecting) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      if (type === 'click') {
        var t = targetOf(e);
        if (t && t !== document.body) select(t);
      }
    }, true);
  });
  window.addEventListener('pointermove', function (e) {
    if (inspecting) hovered = targetOf(e) === document.body ? null : targetOf(e);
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
      // Kbach's dark mode store follows: @kbach/react's in React mode (kbachModule.ts listens),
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
      if (!inspecting) hovered = null;
    } else if (d.type === 'inspect-trail') {
      // (re)select by trail: after the page changed, or from the breadcrumb
      var el = d.trail ? byTrail(d.trail) : null;
      if (d.trail && !el) post({ type: 'inspect-lost' });
      else select(el);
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
    // (often: a color can change with a class, a stylesheet, a transition, a scroll)
    setInterval(reportPage, 400);
  });

  // --- for the device drawn around the canvas: the page's title, and the color at its top and its
  // bottom edge, which a phone's status bar and home bar take on, as Safari does ------------------
  var lastPage = '';
  function colorAt(y) {
    var el = document.elementFromPoint(window.innerWidth / 2, y);
    for (; el && el.nodeType === 1; el = el.parentElement) {
      var c = getComputedStyle(el).backgroundColor;
      if (!c || c === 'transparent') continue;
      // (a see-through color shows what's under it: look further down)
      var a = /^rgba?\(([^)]*)\)/.exec(c);
      var parts = a ? a[1].split(/[\s,\/]+/).filter(Boolean) : [];
      if (parts.length > 3 && Number(parts[3]) < 0.5) continue;
      return c;
    }
    return getComputedStyle(document.documentElement).backgroundColor || '';
  }
  function reportPage() {
    if (!document.body) return;
    var page = { type: 'page', title: document.title, top: colorAt(1), bottom: colorAt(window.innerHeight - 2) };
    var key = page.title + '|' + page.top + '|' + page.bottom;
    if (key === lastPage) return;
    lastPage = key;
    post(page);
  }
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
