# Changelog

本项目的重要变更记录在此文件中。

格式参考 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循 [Semantic Versioning](https://semver.org/lang/zh-CN/)。

## [Unreleased]

## [2.0.1] - 2026-12-14

### Fixed

- 设置窗口没有圆角：改为透明窗口 + 8px 圆角内容层（与 Windows 11 原生窗口一致）。
- 外观切换（浅色 / 深色 / 跟随系统）的 Tabs 容器缺少圆角，与「提醒窗口关闭方式」的容器不一致。
- 设置页滚动区的不透明背景盖住窗口底部两个圆角；滚动区改为同色 `rounded-b-lg` 背景。
- 设置页滚动区在固定 380×460 窗口内未正确收缩，内容可能溢出窗口底部；补充 `minHeight: 0`。

## [2.0.0] - 2026-12-14

### Changed

- 使用 [Native Shell (nsh)](https://nsh.dev/) 0.9 重写应用，移除 Tauri 2、React 19、Vite 与 pnpm 工具链。
- 单个原生进程替代 WebView2 多进程模型：待机私有内存从实测 ~371 MB 降到 ~60 MB，进程数从 8 降到 1，且不再依赖 WebView2 运行时。
- 提醒覆盖层改用 nsh overlay 窗口与原生关键帧动画；不再移动整个 1920×1080 窗口做抖动。
- 托盘、系统通知、开机自启动、单实例均由 nsh 原生 API 实现。
- 设置持久化改用 nsh `Storage`；首次启动从旧版 `settings.json` 一次性迁移。
- 设置窗口为无边框可拖动窗口，关闭即隐藏；深色 / 浅色 / 跟随系统由主题令牌驱动。
- 增加无头冒烟测试 `App.test.tsx`，CI 改为 `nsh package` + Inno Setup 发布 zip / 安装器。

### Removed

- `src-tauri/`（Rust 后端、窗口工具、抖动、托盘、定时器）、`src/`（React UI）、`vite.config.ts`、`package.json`、`pnpm-lock.yaml`。
