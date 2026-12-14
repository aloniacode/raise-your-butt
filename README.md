# raise-your-butt · 久坐提醒

<p align="center">
  <img src="assets/icon.png" width="128" alt="久坐提醒图标" />
</p>

基于 [Native Shell (nsh)](https://nsh.dev/) 的 Windows 桌面应用 — 系统托盘常驻，按设定间隔触发「系统通知 + 全屏覆盖层抖动」提醒你起身活动。

v2.0.0 起从 Tauri 2 + React 重写为 nsh：**单个原生进程、无 WebView2、无 Node/Rust 工具链依赖**。待机内存从实测 ~525 MB 工作集 / 8 个进程降到 ~60 MB 私有内存 / 1 个进程。

## 功能

- 🖥️ **常驻系统托盘** — 默认无窗口；左键打开设置，右键菜单提供「设置 / 退出」。
- 🪟 **设置弹窗** — 380×460、无边框、可拖动、关闭即隐藏（不退出）。包含提醒间隔（1–180 分钟）、抖动强度（1–10）、关闭方式（自动 / 手动）、自动模式显示时长（2–30 秒）、亮/暗/跟随系统、开机自启动、暂停提醒，以及「测试抖动」。
- 💾 **设置持久化** — nsh `Storage`，写入 `%APPDATA%\com.raiseyourbutt.app\storage.json`；首次启动会从旧版 Tauri 的 `settings.json` 迁移一次。
- ⏰ **后台倒计时** — 修改间隔立即重置；暂停只抑制提醒，倒计时照常循环。
- 🔔 **系统通知** — Windows toast：「该起身活动啦！久坐伤身，起来走走吧」。
- 💥 **全屏抖动** — 透明、置顶、盖住工作区、不抢焦点的覆盖层；卡片用 nsh 原生关键帧动画抖动（UI 线程计算，JS 不参与），强度映射到振幅，约 750 ms。窗口本身不动，Direct2D 只重绘卡片区域。
- 🚪 **关闭模式** — 自动：抖动结束后按设定时长隐藏；手动：保留「我知道了」按钮，点击才隐藏。
- 🎨 **亮 / 暗 / 跟随系统** — nsh 主题令牌（shadcn zinc 色板），`setColorScheme` 原生切换，无首屏闪烁。
- 🚀 **开机自启动** — nsh `Application.setLaunchAtLogin`（HKCU Run key）。
- 🧷 **单实例** — `nsh.json` 的 `singleInstance`：再次启动只唤出已有窗口，不再双开。

## 技术栈

- **Native Shell 0.9**（Windows：Win32 + Direct2D + DirectWrite）
- **TSX**（nsh 的 JSX，非 React）+ `nsh/base` 的 Button / NumberInput / Slider / Switch / Tabs / TitleBar
- **Tailwind 4 子集**（nsh 原生解析）与 `theme.json` 设计令牌
- 动画：`createMotion().play({ keyframes })`，原生执行

## 项目结构

```
raise-your-butt/
├── App.tsx              # 托盘、窗口、定时器、通知、自启、主题装配
├── SettingsView.tsx     # 设置窗口 UI
├── OverlayView.tsx      # 全屏提醒覆盖层 + 原生抖动
├── config.ts            # 设置模型、校验、Storage 读写、旧版迁移
├── overlay.ts           # 覆盖层窗口/抖动 token 共享状态
├── App.test.tsx         # 无头冒烟测试（设置 → 测试抖动 → 覆盖层出现）
├── nsh.json             # 应用 id、窗口默认值、capabilities、单实例
├── theme.json           # light/dark 设计令牌
├── tsconfig.json        # 继承 .nsh/tsconfig.json（由 nsh 生成）
└── assets/              # 应用图标 + 5 个 Tabler SVG 图标
```

## 前置要求

- Windows 10 1809+ / Windows 11
- [nsh](https://nsh.dev/docs/installation)：

```powershell
irm https://nsh.dev/install.ps1 | iex
```

装完重开终端，`nsh --version` 应输出 `0.9.x`。**不需要** Node、pnpm、Rust、WebView2。

## 开发

```powershell
cd D:\WorkSpace\raise-your-butt

nsh run App.tsx              # 打开开发宿主，热更新 ~120 ms
nsh check                    # TypeScript 类型检查
nsh test                     # 无头测试
nsh test --target windows    # 在真实窗口里驱动测试
```

首次启动（或从 Tauri 版升级后首次启动）会弹出设置窗口；之后启动只留托盘。`nsh run` 下开机自启动读取为 `false` 是正常的，打包后才生效。

## 构建

```powershell
nsh package --target windows
```

产物：

```
.nsh/out/久坐提醒/
  久坐提醒.exe              # 单文件运行器（含应用图标）
  nsh/bundle.nshc           # 编译后的应用
  nsh/assets/…              # 图标等资源
.nsh/out/久坐提醒.zip        # 免安装包（~12 MB）
.nsh/out/久坐提醒.iss        # Inno Setup 脚本
.nsh/out/久坐提醒-setup.exe  # 安装器（需本机装有 Inno Setup 6）
```

安装 Inno Setup：`winget install JRSoftware.InnoSetup`，然后重新打包。安装器按 `com.raiseyourbutt.app` 升级、卸载时清理登录项与通知注册，不删用户设置。

## 数据与升级

| 数据 | 位置 |
| --- | --- |
| 新设置 | `%APPDATA%\com.raiseyourbutt.app\storage.json` |
| 旧版设置（只读迁移） | `%APPDATA%\com.raiseyourbutt.app\settings.json` |

- 首次启动读取旧 `settings.json`（`interval_min` / `intensity` / `overlay_mode` / `overlay_duration_sec` / `paused`），迁移后按新区间运行。
- 开机自启动以系统为准读取，不盲目沿用旧布尔值。如果旧版注册的 Run key 仍在，建议在新版里开关一次自启动，或手动删除旧条目。
- 旧版安装在 `%LOCALAPPDATA%\Programs` 之外的路径时，请先卸载再安装新版。

## 设计备注

- **为什么覆盖层窗口是 `kind="overlay"`**：透明、置顶、全工作区、默认不抢焦点；`pointerEvents="auto"` 让提醒期间的点击被遮罩拦截，任务栏仍可用。
- **为什么不移动窗口做抖动**：nsh 的原生关键帧在 UI 线程逐帧计算，只有卡片区域重绘；旧版用 36 次 `SetWindowPos` 搬整个 1920×1080 透明窗口。
- **为什么没有 `window_util` 之类的补丁**：没有 WebView2，`hide()` / `show()` 是原生窗口语义，托盘恢复不需要 minimize 绕行。
- **设置窗口的圆角**：`nsh.json` 里设置 `transparent: true`，内容层用 `rounded-lg`（8px，与 Windows 11 一致）并裁剪；nsh 0.9 没有暴露 DWM 的 `DWMWA_WINDOW_CORNER_PREFERENCE`，透明窗口是当前得到圆角的可行方式。滚动区同样带 `rounded-b-lg` 与背景色，否则它的不透明背景会盖住底部两个圆角。
- **一个进程、两个窗口、一个引擎**：设置与覆盖层共享同一组 signal，没有 IPC、没有序列化、没有窗口 label 分支。

## License

MIT
