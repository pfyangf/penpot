(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var state = {
    source: 'demo',
    sourceLabel: '内置常用图标',
    icons: normalizeDemo(window.ICONFONT_DEMO_ICONS || []),
    query: '',
    size: 24,
    color: '#0F172A'
  };

  var grid = document.getElementById('grid');
  var empty = document.getElementById('empty');
  var count = document.getElementById('count');
  var sourceLabel = document.getElementById('sourceLabel');
  var status = document.getElementById('status');
  var search = document.getElementById('search');
  var colorInput = document.getElementById('color');
  var colorHex = document.getElementById('colorHex');
  var sizes = document.getElementById('sizes');
  var importToggle = document.getElementById('importToggle');
  var importPanel = document.getElementById('importPanel');
  var symbolUrl = document.getElementById('symbolUrl');
  var symbolText = document.getElementById('symbolText');

  function normalizeDemo(list) {
    return list.map(function (item) {
      return { name: item.name, viewBox: '0 0 24 24', body: item.body, stroke: true };
    });
  }

  function setStatus(text, kind) {
    status.textContent = text;
    var footer = status.parentElement;
    footer.classList.remove('success', 'error');
    if (kind) footer.classList.add(kind);
  }

  function makeSvgMarkup(icon, size, color) {
    var viewBox = icon.viewBox || '0 0 1024 1024';
    var body = icon.body.replace(/currentColor/g, color);
    var rootAttrs = 'xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="' + viewBox + '" fill="' + color + '"';
    if (icon.stroke) {
      rootAttrs += ' stroke="' + color + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
    }
    return '<svg ' + rootAttrs + '>' + body + '</svg>';
  }

  function render() {
    var q = state.query.trim().toLowerCase();
    var list = state.icons.filter(function (icon) {
      return !q || icon.name.toLowerCase().indexOf(q) !== -1;
    });
    count.textContent = String(list.length);
    sourceLabel.textContent = state.sourceLabel;
    grid.innerHTML = '';
    empty.hidden = list.length > 0;
    grid.hidden = list.length === 0;

    var frag = document.createDocumentFragment();
    list.forEach(function (icon) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'icon-card';
      card.title = icon.name + '（点击插入）';
      card.setAttribute('aria-label', '插入 ' + icon.name);
      card.innerHTML = makeSvgMarkup(icon, 22, state.color);
      var label = document.createElement('span');
      label.textContent = icon.name;
      card.appendChild(label);
      card.addEventListener('click', function () {
        var markup = makeSvgMarkup(icon, state.size, state.color);
        window.parent.postMessage({
          type: 'insert-icon',
          content: { name: icon.name, svg: markup, size: state.size, color: state.color }
        }, '*');
        setStatus('已插入 ' + icon.name + '（' + state.size + 'px）', 'success');
      });
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  function parseSymbols(raw) {
    var text = String(raw || '');
    var symbols = [];
    var re = /<symbol\b([^>]*)>([\s\S]*?)<\/symbol>/gi;
    var match;
    while ((match = re.exec(text))) {
      var attrs = match[1] || '';
      var body = (match[2] || '').trim();
      var idMatch = /id\s*=\s*["']([^"']+)["']/i.exec(attrs);
      var viewBoxMatch = /viewBox\s*=\s*["']([^"']+)["']/i.exec(attrs);
      if (!idMatch || !body) continue;
      var id = idMatch[1].replace(/^icon[-_]?/i, '');
      if (!id) continue;
      symbols.push({
        name: id,
        viewBox: viewBoxMatch ? viewBoxMatch[1] : '0 0 1024 1024',
        body: body,
        stroke: /stroke\s*=\s*["']currentColor["']/i.test(body) && /fill\s*=\s*["']none["']/i.test(body)
      });
    }
    return symbols;
  }

  function loadSymbols(raw, label) {
    var symbols = parseSymbols(raw);
    if (!symbols.length) {
      setStatus('没有解析到图标，请确认是 Iconfont Symbol 文件', 'error');
      return;
    }
    state.source = 'iconfont';
    state.sourceLabel = label || 'Iconfont 项目图标';
    state.icons = symbols;
    state.query = '';
    search.value = '';
    render();
    if (symbols.length <= 12) {
      setStatus('已加载 ' + symbols.length + ' 个图标。如项目里还有更多图标，请在 iconfont.cn 点击「更新代码」后重新复制 Symbol 链接再加载（旧链接内容不会更新）。', 'success');
    } else {
      setStatus('已加载 ' + symbols.length + ' 个图标', 'success');
    }
  }

  function fetchSymbolFile(url) {
    var target = url.trim();
    if (!target) {
      setStatus('请输入 iconfont Symbol 链接', 'error');
      return;
    }
    if (target.indexOf('//') === 0) target = 'https:' + target;
    // Add cache-busting query so an updated iconfont link is not served from stale browser cache.
    var requestUrl = target + (target.indexOf('?') === -1 ? '?' : '&') + 't=' + Date.now();
    setStatus('正在加载图标库...');
    fetch(requestUrl, { mode: 'cors', cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.text();
      })
      .then(function (text) {
        loadSymbols(text, 'Iconfont 项目图标（' + target.split('/').pop().split('?')[0] + '）');
      })
      .catch(function (err) {
        setStatus('加载失败（可能是跨域限制），请打开链接复制内容后粘贴到下方解析', 'error');
        console.error(err);
      });
  }

  function parseSingleSvg(text, name) {
    var svgMatch = /<svg\b([^>]*)>([\s\S]*?)<\/svg>/i.exec(text || '');
    if (!svgMatch) return null;
    var attrs = svgMatch[1] || '';
    var body = (svgMatch[2] || '').replace(/<title[\s\S]*?<\/title>/gi, '').trim();
    if (!body) return null;
    var vb = /viewBox\s*=\s*["']([^"']+)["']/i.exec(attrs);
    return {
      name: name.replace(/\.svg$/i, '').replace(/^icon[-_]?/i, '') || name,
      viewBox: vb ? vb[1] : '0 0 24 24',
      body: body,
      stroke: /stroke\s*=\s*["']currentColor["']/i.test(body) && /fill\s*=\s*["']none["']/i.test(body)
    };
  }

  function loadLocalSvgFiles(files) {
    var list = Array.prototype.slice.call(files || []);
    if (!list.length) return;
    setStatus('正在读取 SVG 文件...');
    Promise.all(list.map(function (file) {
      return file.text().then(function (text) { return parseSingleSvg(text, file.name); }).catch(function () { return null; });
    })).then(function (icons) {
      icons = icons.filter(Boolean);
      if (!icons.length) {
        setStatus('没有解析到有效的 SVG 图标', 'error');
        return;
      }
      state.source = 'local';
      state.sourceLabel = '本地 SVG 图标';
      state.icons = icons;
      state.query = '';
      search.value = '';
      render();
      setStatus('已加载 ' + icons.length + ' 个本地 SVG 图标', 'success');
    });
  }

  // Toolbar events
  search.addEventListener('input', function () {
    state.query = search.value;
    render();
  });

  sizes.addEventListener('click', function (event) {
    var btn = event.target.closest('button[data-size]');
    if (!btn) return;
    Array.prototype.forEach.call(sizes.querySelectorAll('button'), function (b) {
      b.classList.remove('active');
    });
    btn.classList.add('active');
    state.size = parseInt(btn.getAttribute('data-size'), 10) || 24;
  });

  colorInput.addEventListener('input', function () {
    state.color = (colorInput.value || '#0F172A').toUpperCase();
    colorHex.textContent = state.color;
    render();
  });

  importToggle.addEventListener('click', function () {
    var open = importToggle.getAttribute('aria-expanded') === 'true';
    importToggle.setAttribute('aria-expanded', String(!open));
    importPanel.hidden = open;
  });

  document.getElementById('loadUrl').addEventListener('click', function () {
    fetchSymbolFile(symbolUrl.value);
  });

  document.getElementById('parseText').addEventListener('click', function () {
    var raw = symbolText.value;
    if (!raw.trim()) return setStatus('请先粘贴 iconfont.js 内容', 'error');
    loadSymbols(raw, 'Iconfont 粘贴导入');
  });

  document.getElementById('resetDemo').addEventListener('click', function () {
    state.source = 'demo';
    state.sourceLabel = '内置常用图标';
    state.icons = normalizeDemo(window.ICONFONT_DEMO_ICONS || []);
    state.query = '';
    search.value = '';
    render();
    setStatus('已恢复内置图标');
  });

  document.getElementById('svgFiles').addEventListener('change', function (event) {
    loadLocalSvgFiles(event.target.files);
    event.target.value = '';
  });

  // Theme sync from Penpot plugin host
  window.addEventListener('message', function (event) {
    if (!event.data) return;
    if (event.data.type === 'theme') {
      document.documentElement.setAttribute('data-theme', event.data.content || 'light');
    }
    if (event.data.type === 'inserted') {
      setStatus('已插入图标：' + event.data.name, 'success');
    }
    if (event.data.type === 'insert-error') {
      setStatus('插入失败：' + (event.data.message || ''), 'error');
    }
  });

  var params = new URLSearchParams(window.location.search);
  var theme = params.get('theme') || 'light';
  document.documentElement.setAttribute('data-theme', theme);

  render();
})();
