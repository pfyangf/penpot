/* Penpot Iconfont plugin entry (runs in the plugin sandbox). */
penpot.ui.open(
  'Iconfont 图标库',
  '/plugins/iconfont/ui.html?theme=' + encodeURIComponent(penpot.theme || 'light'),
  { width: 400, height: 640 }
);

penpot.ui.onMessage(function (message) {
  if (!message || message.type !== 'insert-icon') return;

  var name = message.content && message.content.name;
  var svg = message.content && message.content.svg;
  if (!svg || !name) return;

  try {
    var shape = penpot.createShapeFromSvg(svg);
    if (!shape) {
      penpot.ui.sendMessage({ type: 'insert-error', message: '创建图标失败，请检查 SVG 内容' });
      return;
    }
    shape.name = 'iconfont/' + name;
    var center = penpot.viewport.center;
    shape.x = center.x - (shape.width || 0) / 2;
    shape.y = center.y - (shape.height || 0) / 2;
    penpot.ui.sendMessage({ type: 'inserted', name: name });
  } catch (err) {
    penpot.ui.sendMessage({
      type: 'insert-error',
      message: (err && err.message) || String(err)
    });
  }
});

penpot.on('themechange', function (theme) {
  penpot.ui.sendMessage({ type: 'theme', content: theme });
});
