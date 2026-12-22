/* Built-in widget definitions for the Penpot Widgets plugin. */
(function () {
  var C = {
    text: '#0F172A', text2: '#475569', muted: '#94A3B8', border: '#E2E8F0', soft: '#F1F5F9',
    surface: '#FFFFFF', panel: '#F8FAFC', primary: '#4F46E5', primarySoft: '#EEF2FF', primaryBorder: '#C7D2FE',
    green: '#059669', greenSoft: '#ECFDF5', greenBorder: '#A7F3D0', amber: '#B45309', amberSoft: '#FFFBEB', amberBorder: '#FDE68A',
    red: '#DC2626', redSoft: '#FEF2F2', darkSlate: '#334155', sidebar: '#111827', slate: '#CBD5E1', indigoLight: '#E0E7FF'
  };

  function r(x, y, w, h, o) {
    o = o || {};
    var p = { k: 'rect', x: x, y: y, w: w, h: h };
    if (o.fill) p.fill = o.fill;
    if (o.radius !== undefined) p.radius = o.radius;
    if (o.stroke) p.stroke = o.stroke;
    if (o.sw) p.strokeWidth = o.sw;
    if (o.opacity !== undefined) p.opacity = o.opacity;
    if (o.rot) p.rot = o.rot;
    return p;
  }
  function e(x, y, w, h, o) {
    o = o || {};
    var p = { k: 'ellipse', x: x, y: y, w: w, h: h };
    if (o.fill) p.fill = o.fill;
    if (o.stroke) p.stroke = o.stroke;
    if (o.sw) p.strokeWidth = o.sw;
    if (o.opacity !== undefined) p.opacity = o.opacity;
    return p;
  }
  function t(x, y, w, h, text, o) {
    o = o || {};
    return {
      k: 'text', x: x, y: y, w: w, h: h, text: text,
      size: o.size || 12, weight: o.weight || 400, color: o.color || C.text,
      align: o.align || 'left', valign: o.valign || 'center'
    };
  }
  function W(id, name, category, w, h, primitives) {
    return { id: id, name: name, category: category, w: w, h: h, primitives: primitives };
  }

  window.PENPOT_WIDGETS = [
    // ===== 基础 =====
    W('text', '文本', '基础', 120, 28, [
      t(0, 0, 120, 28, '文本内容', { size: 14 })
    ]),
    W('heading', '标题', '基础', 180, 36, [
      t(0, 0, 180, 36, '标题文字', { size: 20, weight: 700 })
    ]),
    W('rect', '矩形', '基础', 120, 64, [
      r(0, 0, 120, 64, { fill: C.border, radius: 8 })
    ]),
    W('circle', '圆形', '基础', 64, 64, [
      e(0, 0, 64, 64, { fill: C.indigoLight })
    ]),
    W('line', '线条', '基础', 140, 2, [
      r(0, 0, 140, 2, { fill: C.muted, radius: 1 })
    ]),
    W('container', '容器', '基础', 180, 120, [
      r(0, 0, 180, 120, { fill: C.surface, stroke: C.border, radius: 12 })
    ]),
    W('button-primary', '主要按钮', '基础', 112, 40, [
      r(0, 0, 112, 40, { fill: C.primary, radius: 10 }),
      t(0, 0, 112, 40, '主要按钮', { size: 13, weight: 600, color: '#FFFFFF', align: 'center' })
    ]),
    W('button-secondary', '次要按钮', '基础', 112, 40, [
      r(0, 0, 112, 40, { fill: C.surface, stroke: C.border, radius: 10 }),
      t(0, 0, 112, 40, '次要按钮', { size: 13, weight: 500, color: C.darkSlate, align: 'center' })
    ]),
    W('button-danger', '危险按钮', '基础', 96, 40, [
      r(0, 0, 96, 40, { fill: C.red, radius: 10 }),
      t(0, 0, 96, 40, '删除', { size: 13, weight: 600, color: '#FFFFFF', align: 'center' })
    ]),
    W('button-text', '文字按钮', '基础', 88, 32, [
      t(0, 0, 88, 32, '文字按钮', { size: 13, weight: 600, color: C.primary, align: 'center' })
    ]),
    W('link-area', '链接区域', '基础', 160, 80, [
      r(0, 0, 160, 80, { fill: C.primarySoft, stroke: C.primaryBorder, radius: 10 }),
      t(0, 0, 160, 80, '链接区域', { size: 13, weight: 600, color: C.primary, align: 'center' })
    ]),
    W('placeholder', '占位符', '基础', 140, 80, [
      r(0, 0, 140, 80, { fill: C.surface, stroke: C.muted, radius: 8 }),
      t(0, 0, 140, 80, '占位符', { size: 12, color: C.muted, align: 'center' })
    ]),
    W('image-placeholder', '图片占位', '基础', 140, 90, [
      r(0, 0, 140, 90, { fill: C.soft, radius: 10 }),
      e(56, 22, 28, 28, { fill: C.slate }),
      t(0, 56, 140, 20, '图片占位', { size: 11, color: C.muted, align: 'center' })
    ]),
    W('avatar', '头像', '基础', 44, 44, [
      e(0, 0, 44, 44, { fill: C.primary }),
      t(0, 0, 44, 44, '杨', { size: 15, weight: 600, color: '#FFFFFF', align: 'center' })
    ]),

    // ===== 表单 =====
    W('input-single', '单行输入', '表单', 220, 64, [
      t(0, 0, 220, 18, '字段名称 *', { size: 12, weight: 600, color: C.darkSlate }),
      r(0, 24, 220, 40, { fill: C.panel, stroke: C.border, radius: 10 }),
      t(14, 24, 190, 40, '请输入内容', { size: 12, color: C.muted })
    ]),
    W('input-multiline', '多行输入', '表单', 220, 102, [
      t(0, 0, 220, 18, '字段名称', { size: 12, weight: 600, color: C.darkSlate }),
      r(0, 24, 220, 78, { fill: C.panel, stroke: C.border, radius: 10 }),
      t(14, 32, 190, 24, '请输入多行内容', { size: 12, color: C.muted })
    ]),
    W('select', '下拉选择器', '表单', 220, 64, [
      t(0, 0, 220, 18, '下拉选择', { size: 12, weight: 600, color: C.darkSlate }),
      r(0, 24, 220, 40, { fill: C.panel, stroke: C.border, radius: 10 }),
      t(14, 24, 150, 40, '请选择', { size: 12, color: C.darkSlate }),
      t(188, 24, 18, 40, '▾', { size: 12, color: C.muted, align: 'center' })
    ]),
    W('search', '搜索框', '表单', 240, 40, [
      r(0, 0, 240, 40, { fill: C.panel, stroke: C.border, radius: 10 }),
      t(14, 0, 200, 40, '搜索内容...', { size: 12, color: C.muted })
    ]),
    W('radio-checked', '单选框-选中', '表单', 140, 24, [
      e(0, 4, 16, 16, { fill: C.primary }),
      e(4, 8, 8, 8, { fill: '#FFFFFF' }),
      e(6, 10, 4, 4, { fill: C.primary }),
      t(24, 0, 100, 24, '已选中', { size: 13 })
    ]),
    W('radio-unchecked', '单选框-未选中', '表单', 140, 24, [
      e(0, 4, 16, 16, { fill: C.slate }),
      e(2, 6, 12, 12, { fill: '#FFFFFF' }),
      t(24, 0, 100, 24, '未选中', { size: 13 })
    ]),
    W('checkbox-checked', '复选框-选中', '表单', 140, 24, [
      r(0, 4, 16, 16, { fill: C.primary, radius: 4 }),
      t(0, 4, 16, 16, '✓', { size: 11, weight: 700, color: '#FFFFFF', align: 'center' }),
      t(24, 0, 100, 24, '已选中项', { size: 13 })
    ]),
    W('checkbox-unchecked', '复选框-未选中', '表单', 140, 24, [
      r(0, 4, 16, 16, { fill: C.surface, stroke: C.slate, radius: 4 }),
      t(24, 0, 100, 24, '未选中项', { size: 13 })
    ]),
    W('switch-on', '开关-开启', '表单', 140, 24, [
      r(0, 2, 44, 20, { fill: C.primary, radius: 10 }),
      e(25, 4, 16, 16, { fill: '#FFFFFF' }),
      t(54, 0, 80, 24, '开启状态', { size: 13 })
    ]),
    W('switch-off', '开关-关闭', '表单', 140, 24, [
      r(0, 2, 44, 20, { fill: C.slate, radius: 10 }),
      e(3, 4, 16, 16, { fill: '#FFFFFF' }),
      t(54, 0, 80, 24, '关闭状态', { size: 13 })
    ]),
    W('badge', '标签', '表单', 64, 24, [
      r(0, 0, 64, 24, { fill: C.primarySoft, radius: 12 }),
      t(0, 0, 64, 24, '标签', { size: 11, weight: 600, color: C.primary, align: 'center' })
    ]),
    W('badge-success', '状态标签', '表单', 64, 24, [
      r(0, 0, 64, 24, { fill: C.greenSoft, radius: 12 }),
      t(0, 0, 64, 24, '已完成', { size: 11, weight: 600, color: C.green, align: 'center' })
    ]),
    W('divider', '分割线', '表单', 200, 1, [
      r(0, 0, 200, 1, { fill: C.border })
    ]),
    W('file-upload', '文件上传', '表单', 260, 72, [
      r(0, 0, 260, 72, { fill: C.surface, stroke: C.slate, radius: 10 }),
      t(0, 14, 260, 20, '点击或拖拽文件到此处上传', { size: 12, weight: 600, color: C.darkSlate, align: 'center' }),
      t(0, 40, 260, 18, '支持 PDF、Word、Excel，单个不超过 20MB', { size: 10, color: C.muted, align: 'center' })
    ]),

    // ===== 导航 =====
    W('top-nav', '顶部导航栏', '导航', 340, 56, [
      r(0, 0, 340, 56, { fill: C.surface, stroke: C.border, radius: 10 }),
      t(16, 0, 92, 56, '云枢后台', { size: 15, weight: 700, color: C.primary }),
      t(116, 0, 42, 56, '首页', { size: 13, weight: 600, color: C.text, align: 'center' }),
      t(162, 0, 42, 56, '产品', { size: 13, color: C.text2, align: 'center' }),
      t(208, 0, 42, 56, '方案', { size: 13, color: C.text2, align: 'center' }),
      t(254, 0, 42, 56, '关于', { size: 13, color: C.text2, align: 'center' }),
      e(296, 14, 28, 28, { fill: C.primary }),
      t(296, 14, 28, 28, '杨', { size: 12, weight: 600, color: '#FFFFFF', align: 'center' })
    ]),
    W('side-nav', '侧边导航', '导航', 200, 220, [
      r(0, 0, 200, 220, { fill: C.sidebar, radius: 12 }),
      t(16, 10, 160, 26, '云枢后台', { size: 14, weight: 700, color: '#FFFFFF' }),
      r(10, 48, 180, 34, { fill: C.primary, radius: 8 }),
      t(24, 48, 140, 34, '数据概览', { size: 12, weight: 600, color: '#FFFFFF' }),
      t(24, 88, 140, 32, '订单管理', { size: 12, weight: 500, color: C.slate }),
      t(24, 122, 140, 32, '商品管理', { size: 12, weight: 500, color: C.slate }),
      t(24, 156, 140, 32, '客户管理', { size: 12, weight: 500, color: C.slate }),
      t(24, 190, 140, 24, '系统设置', { size: 12, weight: 500, color: C.slate })
    ]),
    W('tabs', '标签页', '导航', 280, 40, [
      r(0, 39, 280, 1, { fill: C.border }),
      t(0, 0, 60, 38, '概览', { size: 13, weight: 600, color: C.primary, align: 'center' }),
      r(16, 38, 28, 2, { fill: C.primary, radius: 1 }),
      t(66, 0, 60, 38, '订单', { size: 13, color: C.text2, align: 'center' }),
      t(132, 0, 60, 38, '数据', { size: 13, color: C.text2, align: 'center' }),
      t(198, 0, 60, 38, '设置', { size: 13, color: C.text2, align: 'center' })
    ]),
    W('breadcrumb', '面包屑', '导航', 260, 24, [
      t(0, 0, 260, 24, '首页  /  订单管理  /  订单详情', { size: 12, color: '#64748B' })
    ]),
    W('pagination', '分页', '导航', 260, 36, [
      r(0, 2, 32, 32, { fill: C.surface, stroke: C.border, radius: 8 }),
      t(0, 2, 32, 32, '‹', { size: 14, color: C.text2, align: 'center' }),
      r(38, 2, 32, 32, { fill: C.primary, radius: 8 }),
      t(38, 2, 32, 32, '1', { size: 12, weight: 600, color: '#FFFFFF', align: 'center' }),
      r(76, 2, 32, 32, { fill: C.surface, stroke: C.border, radius: 8 }),
      t(76, 2, 32, 32, '2', { size: 12, color: C.text2, align: 'center' }),
      r(114, 2, 32, 32, { fill: C.surface, stroke: C.border, radius: 8 }),
      t(114, 2, 32, 32, '3', { size: 12, color: C.text2, align: 'center' }),
      t(150, 2, 24, 32, '…', { size: 12, color: C.muted, align: 'center' }),
      r(176, 2, 40, 32, { fill: C.surface, stroke: C.border, radius: 8 }),
      t(176, 2, 40, 32, '249', { size: 12, color: C.text2, align: 'center' }),
      r(222, 2, 32, 32, { fill: C.surface, stroke: C.border, radius: 8 }),
      t(222, 2, 32, 32, '›', { size: 14, color: C.text2, align: 'center' })
    ]),
    W('steps', '步骤条', '导航', 320, 64, [
      e(0, 4, 28, 28, { fill: C.primary }),
      t(0, 4, 28, 28, '1', { size: 12, weight: 600, color: '#FFFFFF', align: 'center' }),
      r(36, 17, 84, 2, { fill: C.border }),
      e(128, 4, 28, 28, { fill: C.primarySoft }),
      t(128, 4, 28, 28, '2', { size: 12, weight: 600, color: C.primary, align: 'center' }),
      r(164, 17, 84, 2, { fill: C.border }),
      e(256, 4, 28, 28, { fill: C.soft }),
      t(256, 4, 28, 28, '3', { size: 12, weight: 600, color: C.muted, align: 'center' }),
      t(0, 40, 96, 20, '填写信息', { size: 12, weight: 600, color: C.text, align: 'center' }),
      t(110, 40, 96, 20, '确认订单', { size: 12, color: C.text2, align: 'center' }),
      t(222, 40, 96, 20, '完成', { size: 12, color: C.muted, align: 'center' })
    ]),
    W('arrow', '箭头', '导航', 80, 32, [
      t(0, 0, 80, 32, '→', { size: 24, color: C.text2, align: 'center' })
    ]),

    // ===== 数据展示 =====
    W('stat-card', '统计卡片', '数据展示', 220, 108, [
      r(0, 0, 220, 108, { fill: C.surface, stroke: C.border, radius: 14 }),
      r(16, 18, 36, 36, { fill: C.primarySoft, radius: 10 }),
      t(16, 18, 36, 36, '¥', { size: 16, weight: 700, color: C.primary, align: 'center' }),
      t(64, 16, 140, 18, '今日销售额', { size: 12, color: C.text2 }),
      t(64, 38, 146, 32, '¥128,640', { size: 22, weight: 700, color: C.text }),
      t(64, 74, 50, 20, '+12.5%', { size: 11, weight: 600, color: C.green }),
      t(120, 74, 60, 20, '较上周', { size: 11, color: C.muted })
    ]),
    W('table', '表格', '数据展示', 360, 176, [
      r(0, 0, 360, 176, { fill: C.surface, stroke: C.border, radius: 12 }),
      r(1, 1, 358, 36, { fill: C.panel, radius: 11 }),
      t(16, 1, 100, 36, '订单号', { size: 11, weight: 500, color: C.text2 }),
      t(142, 1, 70, 36, '客户', { size: 11, weight: 500, color: C.text2 }),
      t(226, 1, 60, 36, '金额', { size: 11, weight: 500, color: C.text2, align: 'right' }),
      t(292, 1, 54, 36, '状态', { size: 11, weight: 500, color: C.text2 }),
      t(16, 40, 120, 42, '#20261222-001', { size: 11, color: C.darkSlate }),
      t(142, 40, 70, 42, '林晓雨', { size: 12, color: C.text }),
      t(214, 40, 72, 42, '¥89.00', { size: 12, weight: 600, color: C.text, align: 'right' }),
      r(286, 50, 50, 22, { fill: C.greenSoft, radius: 11 }),
      t(286, 50, 50, 22, '已完成', { size: 10, weight: 600, color: C.green, align: 'center' }),
      r(12, 82, 336, 1, { fill: C.soft }),
      t(16, 84, 120, 42, '#20261222-002', { size: 11, color: C.darkSlate }),
      t(142, 84, 70, 42, '陈思远', { size: 12, color: C.text }),
      t(214, 84, 72, 42, '¥398.00', { size: 12, weight: 600, color: C.text, align: 'right' }),
      r(286, 94, 50, 22, { fill: C.amberSoft, radius: 11 }),
      t(286, 94, 50, 22, '待发货', { size: 10, weight: 600, color: C.amber, align: 'center' }),
      r(12, 126, 336, 1, { fill: C.soft }),
      t(16, 128, 120, 42, '#20261222-003', { size: 11, color: C.darkSlate }),
      t(142, 128, 70, 42, '周明哲', { size: 12, color: C.text }),
      t(214, 128, 72, 42, '¥69.00', { size: 12, weight: 600, color: C.text, align: 'right' }),
      r(286, 138, 50, 22, { fill: '#EFF6FF', radius: 11 }),
      t(286, 138, 50, 22, '配送中', { size: 10, weight: 600, color: '#2563EB', align: 'center' })
    ]),
    W('list-item', '列表项', '数据展示', 280, 60, [
      r(0, 0, 280, 60, { fill: C.surface }),
      e(0, 10, 40, 40, { fill: C.primary }),
      t(0, 10, 40, 40, '林', { size: 14, weight: 600, color: '#FFFFFF', align: 'center' }),
      t(52, 8, 130, 20, '林晓雨', { size: 13, weight: 600, color: C.text }),
      t(52, 29, 150, 18, '订单 #20261222-001', { size: 11, color: C.muted }),
      t(196, 14, 80, 24, '¥89.00', { size: 13, weight: 700, color: C.text, align: 'right' })
    ]),
    W('progress', '进度条', '数据展示', 240, 40, [
      t(0, 0, 90, 18, '完成进度', { size: 12, color: C.text2 }),
      t(170, 0, 70, 18, '65%', { size: 12, weight: 700, color: C.text, align: 'right' }),
      r(0, 24, 240, 8, { fill: C.soft, radius: 4 }),
      r(0, 24, 156, 8, { fill: C.primary, radius: 4 })
    ]),
    W('card', '卡片', '数据展示', 240, 156, [
      r(0, 0, 240, 156, { fill: C.surface, stroke: C.border, radius: 14 }),
      r(1, 1, 238, 68, { fill: C.primarySoft, radius: 13 }),
      e(18, 16, 28, 28, { fill: C.primary }),
      t(18, 16, 28, 28, '图', { size: 12, weight: 600, color: '#FFFFFF', align: 'center' }),
      t(16, 80, 208, 22, '卡片标题', { size: 15, weight: 700, color: C.text }),
      t(16, 105, 208, 18, '这里是卡片的描述内容', { size: 12, color: C.muted }),
      t(16, 128, 130, 20, '查看详情 →', { size: 12, weight: 600, color: C.primary })
    ]),
    W('empty', '空状态', '数据展示', 240, 132, [
      e(97, 8, 46, 46, { fill: C.soft }),
      t(97, 8, 46, 46, '空', { size: 16, weight: 600, color: C.muted, align: 'center' }),
      t(0, 64, 240, 22, '暂无数据', { size: 14, weight: 600, color: C.text, align: 'center' }),
      t(0, 90, 240, 18, '点击上方按钮创建第一条记录', { size: 11, color: C.muted, align: 'center' })
    ]),
    W('desc-list', '描述列表', '数据展示', 260, 96, [
      t(0, 0, 80, 30, '订单编号', { size: 12, color: C.muted }),
      t(88, 0, 172, 30, '#20261222-018', { size: 12, color: C.text }),
      r(0, 31, 260, 1, { fill: C.soft }),
      t(0, 32, 80, 30, '客户名称', { size: 12, color: C.muted }),
      t(88, 32, 172, 30, '林晓雨', { size: 12, color: C.text }),
      r(0, 63, 260, 1, { fill: C.soft }),
      t(0, 64, 80, 30, '下单时间', { size: 12, color: C.muted }),
      t(88, 64, 172, 30, '2026-12-22 14:32', { size: 12, color: C.text })
    ]),

    // ===== 反馈 =====
    W('modal', '弹窗', '反馈', 320, 190, [
      r(0, 0, 320, 190, { fill: C.surface, stroke: C.border, radius: 16 }),
      t(20, 16, 200, 24, '确认操作', { size: 16, weight: 700, color: C.text }),
      t(20, 46, 280, 22, '确定要删除这条记录吗？删除后无法恢复。', { size: 12, color: '#64748B' }),
      r(106, 134, 88, 36, { fill: C.surface, stroke: C.border, radius: 9 }),
      t(106, 134, 88, 36, '取消', { size: 12, weight: 500, color: C.darkSlate, align: 'center' }),
      r(206, 134, 94, 36, { fill: C.primary, radius: 9 }),
      t(206, 134, 94, 36, '确认', { size: 12, weight: 600, color: '#FFFFFF', align: 'center' })
    ]),
    W('alert-warning', '警告提示', '反馈', 320, 56, [
      r(0, 0, 320, 56, { fill: C.amberSoft, stroke: C.amberBorder, radius: 10 }),
      t(14, 0, 292, 56, '注意：当前配置即将到期，请及时续费', { size: 12, weight: 500, color: C.amber })
    ]),
    W('alert-success', '成功提示', '反馈', 320, 56, [
      r(0, 0, 320, 56, { fill: C.greenSoft, stroke: C.greenBorder, radius: 10 }),
      t(14, 0, 292, 56, '操作成功：数据已保存', { size: 12, weight: 500, color: '#047857' })
    ]),
    W('toast', 'Toast 提示', '反馈', 200, 44, [
      r(0, 0, 200, 44, { fill: C.text, radius: 10 }),
      t(0, 0, 200, 44, '保存成功', { size: 13, weight: 600, color: '#FFFFFF', align: 'center' })
    ]),
    W('loading', '加载中', '反馈', 160, 60, [
      e(42, 20, 8, 8, { fill: C.slate }),
      e(60, 16, 16, 16, { fill: C.text2 }),
      e(84, 20, 8, 8, { fill: C.slate }),
      t(0, 40, 160, 18, '加载中...', { size: 11, color: C.muted, align: 'center' })
    ]),
    W('tooltip', '气泡提示', '反馈', 160, 40, [
      r(0, 0, 160, 40, { fill: C.text, radius: 8 }),
      t(0, 0, 160, 40, '提示文字内容', { size: 12, weight: 500, color: '#FFFFFF', align: 'center' })
    ]),

    // ===== 图表 =====
    W('bar-chart', '柱状图', '图表', 300, 180, [
      r(0, 0, 300, 180, { fill: C.surface, stroke: C.border, radius: 12 }),
      t(16, 12, 160, 22, '销售趋势', { size: 14, weight: 700, color: C.text }),
      r(24, 150, 252, 1, { fill: C.border }),
      r(30, 108, 18, 42, { fill: C.indigoLight, radius: 4 }),
      r(66, 92, 18, 58, { fill: C.indigoLight, radius: 4 }),
      r(102, 114, 18, 36, { fill: C.indigoLight, radius: 4 }),
      r(138, 82, 18, 68, { fill: C.indigoLight, radius: 4 }),
      r(174, 100, 18, 50, { fill: C.indigoLight, radius: 4 }),
      r(210, 70, 18, 80, { fill: C.indigoLight, radius: 4 }),
      r(246, 54, 18, 96, { fill: C.primary, radius: 4 })
    ]),
    W('donut', '环形进度', '图表', 160, 160, [
      e(20, 10, 120, 120, { fill: C.primarySoft }),
      e(40, 30, 80, 80, { fill: C.surface }),
      t(40, 58, 80, 28, '68%', { size: 22, weight: 700, color: C.text, align: 'center' }),
      t(40, 88, 80, 18, '完成率', { size: 11, color: C.muted, align: 'center' })
    ])
  ];
})();
