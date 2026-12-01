// Runs INSIDE the playground canvas (imported ?raw and inlined into the srcdoc before
// canvas-runtime.js, untouched by the bundler): variant groups for classes the page writes
// while it runs. React's className, a script's classList and the morphed body can hold
// `hover:(bg-blue-7 underline)`; the runtime writes it as `hover:bg-blue-7 hover:underline`
// before the browser paints, as @kbach/browser does on a real page (2026-12-01).
//
// The same rules as @kbach/react/tools' classesWithOffsets and the engine's groups.rs, without
// the offsets. tests/groups.mjs runs this file against the engine's own expand_groups.
var __kbFlatClasses = (function () {
  /** Whitespace-separated pieces of s[from..to) outside every (…) and […]. */
  function split(s, from, to) {
    var parts = [];
    var depth = 0;
    var start = -1;
    for (var i = from; i < to; i++) {
      var ch = s[i];
      if (ch === '(' || ch === '[') depth++;
      else if (ch === ')' || ch === ']') depth--;
      var space = /\s/.test(ch);
      if (space && depth <= 0) {
        if (start >= 0) parts.push([start, i]);
        start = -1;
        depth = Math.max(depth, 0);
      } else if (start < 0 && !space) {
        start = i;
      }
    }
    if (start >= 0) parts.push([start, to]);
    return parts;
  }

  function walk(s, from, to, prefix, important, out) {
    function leaf() {
      // a piece that only held together through an unclosed `(`, or a bare `:(`: each word as it is
      var words = s.slice(from, to).match(/\S+/g) || [];
      for (var k = 0; k < words.length; k++) {
        var word = words[k];
        var bare = word.split(':').pop();
        var bang = important && word.charAt(word.length - 1) !== '!' && bare.charAt(0) !== '!' ? '!' : '';
        out.push(prefix + word + bang);
      }
    }
    // a group's `(`: right after a variant's `:` (a variant before it), outside brackets
    var open = -1;
    var brackets = 0;
    var i;
    for (i = from; i < to; i++) {
      var ch = s[i];
      if (ch === '[') brackets++;
      else if (ch === ']') brackets--;
      else if (ch === '(' && brackets === 0 && i - from > 1 && s[i - 1] === ':') {
        open = i;
        break;
      }
    }
    if (open < 0) return leaf();
    var close = -1;
    var depth = 0;
    for (i = open; i < to; i++) {
      var c = s[i];
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') {
        depth--;
        if (depth === 0) {
          if (c === ')') close = i;
          break;
        }
      }
    }
    if (close < 0) return leaf(); // unbalanced: as written
    var rest = s.slice(close + 1, to);
    if (rest !== '' && rest !== '!') return leaf(); // something glued after it: not a group
    var inner = prefix + s.slice(from, open);
    var parts = split(s, open + 1, close);
    for (var p = 0; p < parts.length; p++) walk(s, parts[p][0], parts[p][1], inner, important || rest === '!', out);
  }

  return function (str) {
    if (str.indexOf(':(') < 0) return str;
    var out = [];
    var parts = split(str, 0, str.length);
    for (var p = 0; p < parts.length; p++) walk(str, parts[p][0], parts[p][1], '', false, out);
    return out.join(' ');
  };
})();
