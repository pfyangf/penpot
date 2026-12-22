/* Penpot Export HTML plugin entry (runs in the plugin sandbox). */
penpot.ui.open(
  '导出 HTML',
  '/plugins/export-html/ui.html?theme=' + encodeURIComponent(penpot.theme || 'light'),
  { width: 360, height: 430 }
);

function safeName(name) {
  return String(name || 'penpot-export')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '') || 'penpot-export';
}

function getPageShapes() {
  var root = penpot.root;
  var all = root && root.children ? root.children.slice() : [];
  var visible = all.filter(function (s) { return s && s.visible !== false; });
  var frames = visible.filter(function (s) { return s.type === 'board'; });
  // Prefer top-level boards so loose shapes / pasted plugin assets outside boards
  // don't get exported on top of the page. Fall back to all top-level shapes.
  return frames.length ? frames : visible;
}

function getContext() {
  var page = penpot.currentPage;
  var topLevel = getPageShapes();
  return {
    fileName: penpot.currentFile && penpot.currentFile.name ? penpot.currentFile.name : 'penpot-file',
    pageName: page && page.name ? page.name : 'Page',
    topLevelCount: topLevel.length,
    selectionCount: penpot.selection ? penpot.selection.length : 0
  };
}

function sendError(message) {
  penpot.ui.sendMessage({ type: 'export-error', message: message });
}

// Penpot 2.20's generateMarkup resolves all descendants and emits them both
// nested and again as flat top-level blocks. Generate one shape at a time and
// keep only the first complete top-level block (the shape with its children).
function extractFirstBlock(markup) {
  var text = String(markup || '');
  var startMatch = /<div\b[^>]*>/i.exec(text);
  if (!startMatch) return text.trim();
  var start = startMatch.index;
  var tagRe = /<(\/?)div\b[^>]*>/gi;
  tagRe.lastIndex = start;
  var depth = 0;
  var match;
  while ((match = tagRe.exec(text))) {
    if (match[1] === '/') depth -= 1;
    else depth += 1;
    if (depth === 0) return text.slice(start, tagRe.lastIndex);
  }
  return text.slice(start);
}

// Penpot generates class names from shape names + id suffix. Shapes with
// non-ASCII-only names (Chinese) end up with selectors starting with a digit
// (e.g. ".22690c9b2aaf"), which browsers ignore as invalid CSS. Prefix those
// class names consistently in both CSS and HTML.
function fixCssSelectors(css) {
  var lines = String(css || '').split('\n');
  var depth = 0;
  var out = [];
  for (var i = 0; i < lines.length; i++) {
    var line = lines[i];
    if (depth === 0) {
      line = line.replace(/\.(\d[A-Za-z0-9_-]*)/g, '.s-$1');
    }
    out.push(line);
    var stripped = line.replace(/"(?:\\.|[^"])*"|'(?:\\.|[^'])*'/g, '');
    depth += (stripped.match(/\{/g) || []).length - (stripped.match(/\}/g) || []).length;
    if (depth < 0) depth = 0;
  }
  return out.join('\n');
}

function fixMarkupClasses(markup) {
  return String(markup || '').replace(/class="([^"]*)"/g, function (_, value) {
    var tokens = value.split(/\s+/).map(function (token) {
      return token && /^\d/.test(token) ? 's-' + token : token;
    });
    return 'class="' + tokens.join(' ') + '"';
  });
}

// Penpot 2.20's CSS codegen computes border-radius for circle/ellipse shapes but
// does not include it in shape-css-properties, so exported circles render as
// squares. Add border-radius: 50% to every rule whose element has class "circle".
function fixCircleRadii(css, markup) {
  var classes = {};
  var circleRe = /class="([^"]*\bcircle\b[^"]*)"/g;
  var match;
  while ((match = circleRe.exec(markup || ''))) {
    match[1].split(/\s+/).forEach(function (token) {
      if (token && token !== 'shape' && token !== 'circle') classes[token] = true;
    });
  }
  var result = String(css || '');
  Object.keys(classes).forEach(function (cls) {
    var escaped = cls.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    var ruleRe = new RegExp('\\.' + escaped + '\\s*\\{([^}]*)\\}', 'g');
    result = result.replace(ruleRe, function (rule, body) {
      if (/border-radius\s*:/.test(body)) return rule;
      return rule.replace('{', '{\n  border-radius: 50%;');
    });
  });
  return result;
}

penpot.ui.onMessage(async function (message) {
  if (!message) return;

  if (message.type === 'ready') {
    penpot.ui.sendMessage({ type: 'context', context: getContext() });
    return;
  }

  if (message.type !== 'export-html') return;

  try {
    var context = getContext();
    var scope = message.scope || 'page';
    var shapes;

    if (scope === 'selection') {
      shapes = (penpot.selection || []).slice();
      if (!shapes.length) {
        sendError('请先在画布中选中要导出的元素，或改用「导出当前页面」');
        return;
      }
    } else {
      shapes = getPageShapes();
      if (!shapes.length) {
        sendError('当前页面没有可导出的内容');
        return;
      }
    }

    var markupParts = [];
    for (var i = 0; i < shapes.length; i++) {
      var rawMarkup = penpot.generateMarkup([shapes[i]], { type: 'html' });
      markupParts.push(fixMarkupClasses(extractFirstBlock(rawMarkup)));
    }
    var markup = markupParts.join('\n');

    var css = penpot.generateStyle(shapes, {
      type: 'css',
      withPrelude: true,
      includeChildren: true
    });
    css = fixCssSelectors(css);
    css = fixCircleRadii(css, markup);
    // Avoid the 100vw + vertical scrollbar horizontal offset/clipping when the
    // file is opened locally on a screen narrower than the artboard.
    css += '\n/* export-html plugin layout fixes */\n' +
      'body { width: 100% !important; min-width: 100% !important; align-items: center; }\n' +
      '@supports (align-items: safe center) { body { align-items: safe center !important; } }\n' +
      '/* Penpot 2.20 code-mode text CSS omits the box height, so vertical-align:center/bottom is lost. */\n' +
      '.shape.text > .text-node-html { width: 100%; height: 100%; }\n' +
      '.shape.text > .text-node-html > .root { width: 100%; height: 100%; }\n';

    var fontFaces = '';
    try {
      if (typeof penpot.generateFontFaces === 'function') {
        fontFaces = await penpot.generateFontFaces(shapes);
      }
    } catch (fontErr) {
      fontFaces = '';
    }

    var title = (scope === 'selection' ? 'selected' : context.pageName);
    var fileName = safeName(context.fileName + '-' + title) + '.html';
    var html = [
      '<!DOCTYPE html>',
      '<html lang="zh-CN">',
      '<head>',
      '<meta charset="UTF-8">',
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
      '<title>' + escapeHtml(context.fileName + ' - ' + title) + '</title>',
      '<style>',
      (fontFaces || ''),
      (css || ''),
      '</style>',
      '</head>',
      '<body>',
      (markup || ''),
      '</body>',
      '</html>'
    ].join('\n');

    penpot.ui.sendMessage({
      type: 'export-result',
      html: html,
      fileName: fileName,
      scope: scope,
      shapeCount: shapes.length
    });
  } catch (err) {
    sendError((err && err.message) || String(err));
  }
});

function escapeHtml(value) {
  return String(value || '').replace(/[&<>"']/g, function (ch) {
    return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch];
  });
}

penpot.on('themechange', function (theme) {
  penpot.ui.sendMessage({ type: 'theme', content: theme });
});
