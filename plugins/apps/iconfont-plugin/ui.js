(function () {
  'use strict';

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var state = {
    source: 'demo',
    sourceLabel: '内置常用图标',
    icons: normalizeDemo(window.ICONFONT_DEMO_ICONS || []),
    query: '',
    size: 24,
    color: '#0F172A',
    keepOriginal: false
  };

  var grid = document.getElementById('grid');
  var empty = document.getElementById('empty');
  var count = document.getElementById('count');
  var sourceLabel = document.getElementById('sourceLabel');
  var status = document.getElementById('status');
  var search = document.getElementById('search');
  var colorInput = document.getElementById('color');
  var colorHex = document.getElementById('colorHex');
  var keepOriginalInput = document.getElementById('keepOriginal');
  var refreshProjectBtn = document.getElementById('refreshProject');
  var sizes = document.getElementById('sizes');
  var importToggle = document.getElementById('importToggle');
  var importPanel = document.getElementById('importPanel');
  var symbolUrl = document.getElementById('symbolUrl');
  var symbolText = document.getElementById('symbolText');
  var projectSelect = document.getElementById('projectSelect');
  var renameProjectBtn = document.getElementById('renameProject');
  var deleteProjectBtn = document.getElementById('deleteProject');
  var renameRow = document.getElementById('renameRow');
  var renameInput = document.getElementById('renameInput');
  var STORAGE_KEY = 'penpot.iconfont.projects.v1';
  var DEMO_ID = '__demo__';
  var projectStore = loadProjectStore();

  function loadProjectStore() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      var parsed = raw ? JSON.parse(raw) : null;
      if (parsed && Array.isArray(parsed.projects)) {
        return { activeId: parsed.activeId || DEMO_ID, projects: parsed.projects };
      }
    } catch (err) {
      console.warn('load iconfont projects failed', err);
    }
    return { activeId: DEMO_ID, projects: [] };
  }

  function saveProjectStore() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(projectStore));
      return true;
    } catch (err) {
      setStatus('项目保存失败：浏览器本地存储不可用或空间不足', 'error');
      return false;
    }
  }

  function newProjectId() {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function findProject(id) {
    for (var i = 0; i < projectStore.projects.length; i++) {
      if (projectStore.projects[i].id === id) return projectStore.projects[i];
    }
    return null;
  }

  function defaultProjectName(prefix) {
    var base = prefix || '图标项目';
    var name = base;
    var n = 2;
    var labels = projectStore.projects.map(function (p) { return p.name; });
    while (labels.indexOf(name) !== -1) {
      name = base + ' ' + n;
      n++;
    }
    return name;
  }

  function renderProjectSelect() {
    projectSelect.innerHTML = '';
    var demoOpt = document.createElement('option');
    demoOpt.value = DEMO_ID;
    demoOpt.textContent = '内置常用图标（' + normalizeDemo(window.ICONFONT_DEMO_ICONS || []).length + '）';
    projectSelect.appendChild(demoOpt);
    projectStore.projects.forEach(function (project) {
      var opt = document.createElement('option');
      opt.value = project.id;
      opt.textContent = project.name + '（' + (project.icons ? project.icons.length : 0) + '）';
      projectSelect.appendChild(opt);
    });
    projectSelect.value = projectStore.activeId;
    var isDemo = projectStore.activeId === DEMO_ID;
    var active = isDemo ? null : findProject(projectStore.activeId);
    renameProjectBtn.disabled = isDemo;
    deleteProjectBtn.disabled = isDemo;
    refreshProjectBtn.disabled = !active || !active.url;
  }

  function applyProject(project) {
    state.source = project.type || 'iconfont';
    state.sourceLabel = project.name;
    state.icons = project.icons || [];
    state.query = '';
    search.value = '';
    collapseImport();
    render();
  }

  function activateProject(id, persist) {
    projectStore.activeId = id;
    if (persist !== false) saveProjectStore();
    renderProjectSelect();
    if (id === DEMO_ID || !findProject(id)) {
      state.source = 'demo';
      state.sourceLabel = '内置常用图标';
      state.icons = normalizeDemo(window.ICONFONT_DEMO_ICONS || []);
      state.query = '';
      search.value = '';
      render();
      return;
    }
    applyProject(findProject(id));
  }

  function upsertProject(options) {
    var existing = null;
    if (options.url) {
      existing = projectStore.projects.find(function (p) { return p.url === options.url; });
    }
    var now = Date.now();
    if (existing) {
      existing.icons = options.icons;
      existing.type = options.type;
      existing.updatedAt = now;
      if (options.url) existing.url = options.url;
      projectStore.activeId = existing.id;
      saveProjectStore();
      renderProjectSelect();
      state.sourceLabel = existing.name;
      return existing;
    }
    var project = {
      id: newProjectId(),
      name: defaultProjectName(options.name),
      url: options.url || '',
      type: options.type || 'iconfont',
      icons: options.icons,
      createdAt: now,
      updatedAt: now
    };
    projectStore.projects.unshift(project);
    projectStore.activeId = project.id;
    saveProjectStore();
    renderProjectSelect();
    state.sourceLabel = project.name;
    return project;
  }

  function projectNameFromUrl(url) {
    try {
      var file = String(url || '').split('/').pop().split('?')[0].replace(/\.js$/i, '');
      return file ? 'Iconfont · ' + file : 'Iconfont 项目';
    } catch (err) {
      return 'Iconfont 项目';
    }
  }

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

  function recolorBody(body, color) {
    return String(body || '')
      .replace(/fill\s*=\s*"([^"]*)"/gi, function (m, v) {
        return /^(none|transparent)$/i.test(v.trim()) ? m : 'fill="' + color + '"';
      })
      .replace(/fill\s*=\s*'([^']*)'/gi, function (m, v) {
        return /^(none|transparent)$/i.test(v.trim()) ? m : "fill='" + color + "'";
      })
      .replace(/stroke\s*=\s*"([^"]*)"/gi, function (m, v) {
        return /^(none|transparent)$/i.test(v.trim()) ? m : 'stroke="' + color + '"';
      })
      .replace(/stroke\s*=\s*'([^']*)'/gi, function (m, v) {
        return /^(none|transparent)$/i.test(v.trim()) ? m : "stroke='" + color + "'";
      })
      .replace(/fill\s*:\s*(?!none\b)[^;"']+/gi, 'fill:' + color)
      .replace(/stroke\s*:\s*(?!none\b)[^;"']+/gi, 'stroke:' + color)
      .replace(/currentColor/g, color);
  }

  function makeSvgMarkup(icon, size, color) {
    var viewBox = icon.viewBox || '0 0 1024 1024';
    var preserve = state.keepOriginal && !icon.stroke;
    var body = preserve ? icon.body : recolorBody(icon.body, color);
    var rootFill = icon.stroke ? 'none' : (preserve ? '#000000' : color);
    var rootAttrs = 'xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="' + viewBox + '" fill="' + rootFill + '"';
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
      card.innerHTML = makeSvgMarkup(icon, 24, state.color);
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

  function collapseImport() {
    importToggle.setAttribute('aria-expanded', 'false');
    importPanel.hidden = true;
  }

  function loadSymbols(raw, label, meta) {
    var symbols = parseSymbols(raw);
    if (!symbols.length) {
      if (!(meta && meta.silent)) {
        setStatus('没有解析到图标，请确认是 Iconfont Symbol 文件', 'error');
      }
      return;
    }
    meta = meta || {};
    var project = upsertProject({
      name: meta.name || label || 'Iconfont 项目',
      url: meta.url || '',
      type: meta.type || 'iconfont',
      icons: symbols
    });
    state.source = project.type;
    state.sourceLabel = project.name;
    state.icons = symbols;
    state.query = '';
    search.value = '';
    render();
    if (meta.silent) return;
    collapseImport();
    if (symbols.length <= 12) {
      setStatus('已加载 ' + symbols.length + ' 个图标，已保存到项目「' + project.name + '」。如项目里还有更多图标，请在 iconfont.cn 点击「更新代码」后复制新的 Symbol 链接再加载。', 'success');
    } else {
      setStatus('已加载 ' + symbols.length + ' 个图标，已保存到项目「' + project.name + '」', 'success');
    }
  }

  function fetchSymbolFile(url, options) {
    options = options || {};
    var silent = !!options.silent;
    var target = String(url || '').trim();
    if (!target) {
      if (!silent) setStatus('请输入 iconfont Symbol 链接', 'error');
      return;
    }
    if (target.indexOf('//') === 0) target = 'https:' + target;
    // Add cache-busting query so an updated iconfont link is not served from stale browser cache.
    var requestUrl = target + (target.indexOf('?') === -1 ? '?' : '&') + 't=' + Date.now();
    if (!silent) setStatus('正在加载图标库...');
    return fetch(requestUrl, { mode: 'cors', cache: 'no-store' })
      .then(function (response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.text();
      })
      .then(function (text) {
        var pname = projectNameFromUrl(target);
        loadSymbols(text, pname, { url: target, name: pname, type: 'iconfont', silent: silent });
      })
      .catch(function (err) {
        if (!silent) {
          setStatus('加载失败（可能是跨域限制），请打开链接复制内容后粘贴到下方解析', 'error');
        }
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
      var project = upsertProject({ name: '本地 SVG 图标', type: 'local', icons: icons });
      applyProject(project);
      setStatus('已加载 ' + icons.length + ' 个本地 SVG 图标，已保存到项目「' + project.name + '」', 'success');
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

  keepOriginalInput.addEventListener('change', function () {
    state.keepOriginal = !!keepOriginalInput.checked;
    colorInput.disabled = state.keepOriginal;
    render();
    setStatus(state.keepOriginal ? '已开启保留原色：插入时保持 Iconfont 图标原始配色' : '已切换为统一颜色：使用当前颜色为图标着色');
  });

  importToggle.addEventListener('click', function () {
    var open = importToggle.getAttribute('aria-expanded') === 'true';
    importToggle.setAttribute('aria-expanded', String(!open));
    importPanel.hidden = open;
  });

  document.getElementById('loadUrl').addEventListener('click', function () {
    fetchSymbolFile(symbolUrl.value);
  });

  refreshProjectBtn.addEventListener('click', function () {
    if (projectStore.activeId === DEMO_ID) return;
    var current = findProject(projectStore.activeId);
    if (!current || !current.url) {
      setStatus('当前项目没有保存链接（例如本地 SVG 或粘贴导入），请手动导入新图标', 'error');
      return;
    }
    renameRow.hidden = true;
    fetchSymbolFile(current.url);
  });

  document.getElementById('parseText').addEventListener('click', function () {
    var raw = symbolText.value;
    if (!raw.trim()) return setStatus('请先粘贴 iconfont.js 内容', 'error');
    loadSymbols(raw, 'Iconfont 粘贴导入', { name: 'Iconfont 粘贴导入', type: 'iconfont' });
  });

  document.getElementById('resetDemo').addEventListener('click', function () {
    renameRow.hidden = true;
    activateProject(DEMO_ID);
    setStatus('已切换到内置图标');
  });

  projectSelect.addEventListener('change', function () {
    renameRow.hidden = true;
    activateProject(projectSelect.value);
    var current = projectStore.activeId === DEMO_ID ? null : findProject(projectStore.activeId);
    setStatus(current ? '已切换到项目「' + current.name + '」' : '已切换到内置图标');
  });

  renameProjectBtn.addEventListener('click', function () {
    if (projectStore.activeId === DEMO_ID) return;
    var current = findProject(projectStore.activeId);
    if (!current) return;
    renameInput.value = current.name;
    renameRow.hidden = false;
    renameInput.focus();
    renameInput.select();
  });

  document.getElementById('renameCancel').addEventListener('click', function () {
    renameRow.hidden = true;
  });

  document.getElementById('renameSave').addEventListener('click', function () {
    var current = findProject(projectStore.activeId);
    if (!current) return;
    var next = renameInput.value.trim();
    if (!next) {
      setStatus('项目名称不能为空', 'error');
      return;
    }
    current.name = next;
    current.updatedAt = Date.now();
    saveProjectStore();
    renameRow.hidden = true;
    state.sourceLabel = next;
    renderProjectSelect();
    sourceLabel.textContent = next;
    setStatus('项目已重命名为「' + next + '」', 'success');
  });

  renameInput.addEventListener('keydown', function (event) {
    if (event.key === 'Enter') document.getElementById('renameSave').click();
    if (event.key === 'Escape') renameRow.hidden = true;
  });

  deleteProjectBtn.addEventListener('click', function () {
    if (projectStore.activeId === DEMO_ID) return;
    var current = findProject(projectStore.activeId);
    if (!current) return;
    projectStore.projects = projectStore.projects.filter(function (p) { return p.id !== current.id; });
    saveProjectStore();
    renameRow.hidden = true;
    activateProject(DEMO_ID);
    setStatus('已删除项目「' + current.name + '」');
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

  // Restore saved projects; fall back to demo if active project no longer exists.
  if (projectStore.activeId !== DEMO_ID && !findProject(projectStore.activeId)) {
    projectStore.activeId = DEMO_ID;
  }
  activateProject(projectStore.activeId, false);

  // Silently refresh the active iconfont project from its saved URL so updated
  // icons are picked up automatically, while still showing cached icons if offline.
  var startupProject = projectStore.activeId === DEMO_ID ? null : findProject(projectStore.activeId);
  if (startupProject && startupProject.type === 'iconfont' && startupProject.url) {
    fetchSymbolFile(startupProject.url, { silent: true });
  }
})();
