# 导出 HTML 插件（Penpot）

将 Penpot 当前页面的全部画板或选中元素导出为独立的 HTML + CSS 文件。

## 功能

- 使用 Penpot 插件 API 的 `generateMarkup` 和 `generateStyle` 生成 HTML / CSS 代码
- 支持导出「当前页面所有顶层画板」或「当前选中的元素」
- 自动尝试通过 `generateFontFaces` 补齐字体声明
- 生成单文件 `.html` 并自动触发浏览器下载

## 安装地址

```
http://192.168.0.156:9011/plugins/export-html/manifest.json
```

## 注意

- 导出的 HTML/CSS 是静态设计还原代码，适合交给前端继续开发
- 下拉框、输入框等表单交互不是 Penpot 原型自带的运行时行为，需要在 HTML/前端中实现
- 如果只想导出某个画板，先在 Penpot 中选中它，再点击「导出选中元素」
- 插件已处理 Penpot 2.20 `generateMarkup` / `generateStyle` 的已知问题：
  1. 中文命名图层的 class 选择器可能以数字开头（浏览器会忽略），导出时统一加 `s-` 前缀
  2. `generateMarkup` 会把所有子图层同时平铺再输出一遍，导出时按顶层画板逐个生成并只保留完整块
  3. 圆形/椭圆图层的 CSS 缺少 `border-radius: 50%`（导出后变方块），导出时自动补齐
  4. 文本图层 code 模式缺少容器高度，`vertical-align: center/bottom` 失效导致文字偏上，导出时自动补 `.text-node-html` / `.root` 的 100% 宽高
  5. body 的 `100vw` 在带纵向滚动条时产生偏移/横向溢出，导出时用安全居中样式修正
- 页面导出默认只导出顶层画板（board），画布外零散粘贴的图标/图形不会盖在页面上；需要导出零散元素请用「导出选中元素」
