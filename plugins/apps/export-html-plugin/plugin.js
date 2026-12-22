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

function getContext() {
  var page = penpot.currentPage;
  var root = penpot.root;
  var topLevel = root && root.children ? root.children.filter(function (s) { return s.visible !== false; }) : [];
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
      var root = penpot.root;
      shapes = root && root.children && root.children.length ? root.children.slice() : [root];
      if (!shapes.length) {
        sendError('当前页面没有可导出的内容');
        return;
      }
    }

    var markup = penpot.generateMarkup(shapes, { type: 'html' });
    var css = penpot.generateStyle(shapes, {
      type: 'css',
      withPrelude: true,
      includeChildren: true
    });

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
