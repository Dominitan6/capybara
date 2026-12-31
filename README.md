# 水豚去哪了

一款竖屏逻辑解谜游戏。每行、每列、每种颜色各有一只吨吨。两只吨吨不能挨着，斜着也不行。

本项目采用 **「HTML 原型快速验证 + 纯原生 Swift / SwiftUI iOS 工程」** 的双轨结构，不使用任何跨平台框架：

- **`web/`**：完整保留原有 HTML 网页版（零改动），用于快速体验、确认玩法和迭代关卡。
- **`Sources/DundunCore/`**：纯 Swift 核心游戏引擎与题库（零 UI 依赖，可通过 SwiftPM 直接运行单元测试）。
- **`App/`**：纯原生 SwiftUI iOS 应用层（MVVM + Observation）。

## 目录结构

```text
水豚去哪了/
├── Package.swift                 # Swift Package Manager 配置（DundunCore 核心包）
├── Sources/
│   └── DundunCore/               # 纯 Swift 游戏核心引擎
│       ├── Models/               # 棋盘、坐标/调色板、关卡题面、进度模型
│       ├── Engine/               # 逻辑求解器、提示文案引擎、单局状态机
│       └── Support/              # 关卡限制与章节规则
├── Tests/
│   └── DundunCoreTests/          # Swift Testing 核心单元测试
├── App/                          # 原生 iOS SwiftUI 应用层
│   ├── DundunApp.swift           # @main 应用入口与导航路由
│   ├── AppState.swift            # 全局 @Observable 状态协调
│   ├── Features/                 # 按功能划分页面（Home / Travel / Daily / Game / Settings / Result）
│   ├── Services/                 # 本地持久化、音效、触感反馈
│   ├── SharedUI/                 # 设计令牌与通用矢量视图
│   └── Resources/Assets/         # 游戏插画原图（beach/picnic/room/onsen/card10~30/title-sky）
├── web/                          # 完整保留的 HTML 网页原型（原文件与插画均保留）
└── docs/
    └── ARCHITECTURE.md           # 架构说明与「网页定稿 -> Swift 同步」流程
```

## 快速体验网页原型

```sh
cd web
python3 -m http.server 3000 --bind 127.0.0.1
```

打开 [游戏首页](http://127.0.0.1:3000/) 即可直接试玩，无需安装 npm 依赖。

打包离线单文件版（需要 Node.js 20+）：

```sh
cd web
npm ci
npm run build
```

验证网页版逻辑测试（需要 Node.js 20+）：

```sh
cd web
npm test
```

## 验证原生 Swift 核心引擎

在项目根目录运行：

```sh
swift test
```

测试会独立枚举全部 30 个主线关卡与 31 个每日题面的所有合法解，验证区域连通性、唯一解、逻辑推导步骤、提示文案、调色板唯一性以及 `GameSession` 单局状态机。

## 后续在 Xcode 中运行 iOS 应用

当前已搭建好完整的 Swift / SwiftUI 目录与核心代码。安装完整版 Xcode 后：

1. 新建 iOS App 工程（SwiftUI + Swift）。
2. 添加根目录作为本地 Swift Package 依赖并链接 `DundunCore`。
3. 将 `App/` 下的 Swift 文件加入 App Target，并将 `App/Resources/Assets/*.webp` 导入 `Assets.xcassets`。
4. 按需补充 `Canvas` / SVG 矢量角色绘制和音频资源（`.caf` / `.wav`）。

详细设计与同步规范见 [ARCHITECTURE.md](docs/ARCHITECTURE.md)。
