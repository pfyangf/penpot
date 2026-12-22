(function () {
  'use strict';

  var fileNameEl = document.getElementById('fileName');
  var pageNameEl = document.getElementById('pageName');
  var topCountEl = document.getElementById('topCount');
  var selCountEl = document.getElementById('selCount');
  var exportPageBtn = document.getElementById('exportPage');
  var exportSelectionBtn = document.getElementById('exportSelection');
  var statusEl = document.getElementById('status');

  function setStatus(text, kind) {
    statusEl.textContent = text;
    statusEl.classList.remove('success', 'error');
    if (kind) statusEl.classList.add(kind);
  }

  function setBusy(busy) {
    exportPageBtn.disabled = busy;
    exportSelectionBtn.disabled = busy;
  }

  function downloadFile(fileName, content) {
    var blob = new Blob([content], { type: 'text/html;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(function () {
      URL.revokeObjectURL(url);
      link.remove();
    }, 1000);
  }

  function requestExport(scope) {
    setBusy(true);
    setStatus('正在生成 HTML...');
    window.parent.postMessage({ type: 'export-html', scope: scope }, '*');
  }

  exportPageBtn.addEventListener('click', function () { requestExport('page'); });
  exportSelectionBtn.addEventListener('click', function () { requestExport('selection'); });

  window.addEventListener('message', function (event) {
    var data = event.data;
    if (!data) return;

    if (data.type === 'context') {
      var ctx = data.context || {};
      fileNameEl.textContent = ctx.fileName || '-';
      pageNameEl.textContent = ctx.pageName || '-';
      topCountEl.textContent = String(ctx.topLevelCount == null ? '-' : ctx.topLevelCount);
      selCountEl.textContent = String(ctx.selectionCount == null ? '-' : ctx.selectionCount);
    }

    if (data.type === 'theme') {
      document.documentElement.setAttribute('data-theme', data.content || 'light');
    }

    if (data.type === 'export-result') {
      setBusy(false);
      try {
        downloadFile(data.fileName, data.html);
        var kb = Math.max(1, Math.round((data.html || '').length / 1024));
        var scopeText = data.scope === 'selection' ? '选中元素' : '当前页面';
        setStatus('导出成功：' + data.fileName + '（' + scopeText + '，约 ' + kb + ' KB）', 'success');
      } catch (err) {
        setStatus('下载失败：' + (err.message || err), 'error');
      }
    }

    if (data.type === 'export-error') {
      setBusy(false);
      setStatus('导出失败：' + (data.message || '未知错误'), 'error');
    }
  });

  var params = new URLSearchParams(window.location.search);
  document.documentElement.setAttribute('data-theme', params.get('theme') || 'light');
  window.parent.postMessage({ type: 'ready' }, '*');
  setStatus('准备就绪');
})();
