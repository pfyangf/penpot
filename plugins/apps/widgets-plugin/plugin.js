/* Penpot built-in widget library plugin entry. */
penpot.ui.open(
  '内置组件库',
  '/plugins/widgets/ui.html?theme=' + encodeURIComponent(penpot.theme || 'light'),
  { width: 440, height: 650 }
);

function makeFill(hex, opacity) {
  return { fillColor: hex, fillOpacity: opacity === undefined ? 1 : opacity };
}

function makeStroke(hex, width) {
  return {
    strokeColor: hex,
    strokeOpacity: 1,
    strokeStyle: 'solid',
    strokeWidth: width || 1,
    strokeAlignment: 'inner'
  };
}

function addPrimitive(parent, root, p, index) {
  var ax = root.x + (p.x || 0);
  var ay = root.y + (p.y || 0);

  if (p.k === 'text') {
    var textShape = penpot.createText(p.text || '');
    if (!textShape) return;
    parent.appendChild(textShape);
    textShape.name = '文字-' + String(p.text || '').slice(0, 16);
    textShape.fontFamily = p.font || 'Noto Sans SC';
    textShape.fontSize = String(p.size || 12);
    textShape.fontWeight = String(p.weight || 400);
    textShape.fills = [makeFill(p.color || '#0F172A')];
    textShape.growType = 'fixed';
    textShape.resize(Math.max(4, p.w || 80), Math.max(4, p.h || Math.ceil((p.size || 12) * 1.5)));
    textShape.align = p.align || 'left';
    textShape.verticalAlign = p.valign || 'center';
    textShape.x = ax;
    textShape.y = ay;
    return;
  }

  var shape;
  if (p.k === 'ellipse') {
    shape = penpot.createEllipse();
  } else {
    shape = penpot.createRectangle();
  }
  parent.appendChild(shape);
  shape.name = (p.k === 'ellipse' ? '圆形-' : '矩形-') + (index + 1);
  shape.resize(Math.max(1, p.w || 1), Math.max(1, p.h || 1));
  shape.x = ax;
  shape.y = ay;

  if (p.fill) {
    shape.fills = [makeFill(p.fill, p.opacity)];
  } else {
    shape.fills = [];
  }

  if (p.stroke) {
    shape.strokes = [makeStroke(p.stroke, p.strokeWidth || 1)];
  }

  if (p.k === 'rect' && p.radius) {
    shape.borderRadius = p.radius;
  }

  if (p.rot) {
    shape.rotation = p.rot;
  }
}

function insertWidget(widget) {
  if (!widget || !widget.name || !Array.isArray(widget.primitives)) return;

  var width = Math.max(8, widget.w || 120);
  var height = Math.max(8, widget.h || 40);
  var center = penpot.viewport.center;

  var root = penpot.createBoard();
  root.name = '组件/' + widget.name;
  root.resize(width, height);
  root.x = Math.round(center.x - width / 2);
  root.y = Math.round(center.y - height / 2);
  root.fills = [];
  root.clipContent = false;
  root.children; // touch children list

  widget.primitives.forEach(function (p, i) {
    addPrimitive(root, root, p, i);
  });
}

penpot.ui.onMessage(function (message) {
  if (!message) return;

  if (message.type === 'insert-widget') {
    try {
      insertWidget(message.widget);
      penpot.ui.sendMessage({
        type: 'widget-inserted',
        name: message.widget && message.widget.name
      });
    } catch (err) {
      penpot.ui.sendMessage({
        type: 'widget-error',
        message: (err && err.message) || String(err)
      });
    }
  }
});

penpot.on('themechange', function (theme) {
  penpot.ui.sendMessage({ type: 'theme', content: theme });
});
