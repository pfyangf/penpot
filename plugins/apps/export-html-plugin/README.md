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
