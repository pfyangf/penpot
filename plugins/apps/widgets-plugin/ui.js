(function () {
  'use strict';

  var widgets = window.PENPOT_WIDGETS || [];
  var state = { category: '全部', query: '' };
  var grid = document.getElementById('grid');
  var empty = document.getElementById('empty');
  var count = document.getElementById('count');
  var status = document.getElementById('status');
  var search = document.getElementById('search');
  var categoriesEl = document.getElementById('categories');

  var categories = ['全部'];
  widgets.forEach(function (w) {
    if (categories.indexOf(w.category) === -1) categories.push(w.category);
  });

  function setStatus(text, kind) {
    status.textContent = text;
    status.parentElement.classList.remove('success', 'error');
    if (kind) status.parentElement.classList.add(kind);
  }

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function previewSvg(widget) {
    var parts = [];
    (widget.primitives || []).forEach(function (p) {
      var fill = p.fill || 'none';
      var stroke = p.stroke || 'none';
      var sw = p.strokeWidth || 1;
      var opacity = p.opacity === undefined ? 1 : p.opacity;
      var common = 'fill="' + fill + '" fill-opacity="' + opacity + '" stroke="' + stroke + '" stroke-width="' + sw + '"';
      if (p.k === 'text') {
        var anchor = p.align === 'center' ? 'middle' : p.align === 'right' ? 'end' : 'start';
        var tx = p.align === 'center' ? p.x + p.w / 2 : p.align === 'right' ? p.x + p.w : p.x;
        var ty = p.y + p.h / 2 + (p.size || 12) * 0.34;
        parts.push('<text x="' + tx + '" y="' + ty + '" font-size="' + (p.size || 12) + '" font-weight="' + (p.weight || 400) + '" fill="' + (p.color || '#0F172A') + '" text-anchor="' + anchor + '">' + esc(p.text) + '</text>');
      } else if (p.k === 'ellipse') {
        parts.push('<ellipse cx="' + (p.x + p.w / 2) + '" cy="' + (p.y + p.h / 2) + '" rx="' + (p.w / 2) + '" ry="' + (p.h / 2) + '" ' + common + (p.rot ? ' transform="rotate(' + p.rot + ' ' + (p.x + p.w / 2) + ' ' + (p.y + p.h / 2) + ')"' : '') + '/>');
      } else {
        parts.push('<rect x="' + p.x + '" y="' + p.y + '" width="' + p.w + '" height="' + p.h + '" rx="' + (p.radius || 0) + '" ' + common + (p.rot ? ' transform="rotate(' + p.rot + ' ' + (p.x + p.w / 2) + ' ' + (p.y + p.h / 2) + ')"' : '') + '/>');
      }
    });
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + widget.w + ' ' + widget.h + '" preserveAspectRatio="xMidYMid meet">' + parts.join('') + '</svg>';
  }

  function renderCategories() {
    categoriesEl.innerHTML = '';
    categories.forEach(function (cat) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.textContent = cat;
      btn.className = cat === state.category ? 'active' : '';
      btn.addEventListener('click', function () {
        state.category = cat;
        renderCategories();
        render();
      });
      categoriesEl.appendChild(btn);
    });
  }

  function render() {
    var q = state.query.trim().toLowerCase();
    var list = widgets.filter(function (w) {
      var catOk = state.category === '全部' || w.category === state.category;
      var qOk = !q || w.name.toLowerCase().indexOf(q) !== -1 || w.category.toLowerCase().indexOf(q) !== -1 || w.id.indexOf(q) !== -1;
      return catOk && qOk;
    });
    count.textContent = String(list.length);
    grid.innerHTML = '';
    empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;

    var frag = document.createDocumentFragment();
    list.forEach(function (widget) {
      var tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tile';
      tile.title = '插入 ' + widget.name + '（' + widget.w + '×' + widget.h + '）';
      tile.setAttribute('aria-label', '插入组件 ' + widget.name);
      var preview = document.createElement('div');
      preview.className = 'preview';
      preview.innerHTML = previewSvg(widget);
      var label = document.createElement('span');
      label.textContent = widget.name;
      tile.appendChild(preview);
      tile.appendChild(label);
      tile.addEventListener('click', function () {
        window.parent.postMessage({ type: 'insert-widget', widget: widget }, '*');
        setStatus('已插入组件：' + widget.name, 'success');
      });
      frag.appendChild(tile);
    });
    grid.appendChild(frag);
  }

  search.addEventListener('input', function () {
    state.query = search.value;
    render();
  });

  window.addEventListener('message', function (event) {
    if (!event.data) return;
    if (event.data.type === 'theme') {
      document.documentElement.setAttribute('data-theme', event.data.content || 'light');
    }
    if (event.data.type === 'widget-inserted') {
      setStatus('已插入组件：' + event.data.name, 'success');
    }
    if (event.data.type === 'widget-error') {
      setStatus('插入失败：' + (event.data.message || ''), 'error');
    }
  });

  var params = new URLSearchParams(window.location.search);
  document.documentElement.setAttribute('data-theme', params.get('theme') || 'light');
  renderCategories();
  render();
})();
