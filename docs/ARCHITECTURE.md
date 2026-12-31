# 原生 iOS 架构与双轨同步说明

## 设计原则

1. **纯原生 Swift 技术栈**：目标平台为 iOS（最低 iOS 17），采用 `SwiftUI + Observation (@Observable) + Swift Package Manager`，不引入 Flutter、React Native、Capacitor 或 WebView 等跨平台框架。
2. **核心与 UI 解耦**：所有棋盘数据、逻辑推导、提示文案和单局状态机放在 `Sources/DundunCore/` 中，不依赖 `UIKit` 或 `SwiftUI`，确保可以直接用 `swift test` 在命令行高效验证。
3. **保留 HTML 试玩原型**：`web/` 目录完整保留原有的 HTML/CSS/JS 与 `.webp` 插画资源，用于快速试玩、确认交互手感与调整关卡难度。

## 模块职责

### 1. `Sources/DundunCore`（核心引擎）

| 模块 | 文件 | 职责 |
| --- | --- | --- |
| Models | `Cell.swift` | 坐标、区域颜色调色板、格子标记状态 |
| Models | `Puzzle.swift` | 棋盘数据结构、分组（色块/行/列）与冲突集合 |
| Models | `LevelCatalog.swift` | 30 个主线关卡 + 31 个每日题面 |
| Models | `GameProgress.swift` | 进度、每日成绩与设置项（`Codable`） |
| Engine | `PuzzleSolver.swift` | 逻辑推导求解、独立穷举验证、区域连通性检查 |
| Engine | `HintEngine.swift` | 提示文案、线色推导与技巧教学引导 |
| Engine | `GameSession.swift` | 单局状态机（标Z、擦掉Z、寻找吨吨、失误、计时、结算） |
| Support | `LevelRules.swift` | 章节信息、时间/失误/提示限制、自动标Z规则 |

### 2. `App/`（SwiftUI 应用层）

- **入口与状态**：`DundunApp.swift`、`AppState.swift`
- **功能页面**：`Features/Home`、`Travel`、`Daily`、`Game`、`Settings`、`Result`
- **系统服务**：`ProgressStore`（`UserDefaults`）、`SoundService`（`AudioToolbox` / 可升级 `AVAudioEngine`）、`HapticsService`（`UIFeedbackGenerator`）
- **视觉与资源**：`SharedUI/Theme.swift`、`SharedUI/DundunArtworkView.swift`、`Resources/Assets/*.webp`

## 「网页定稿 → Swift 同步」对照表

后续在 `web/` 中确定新玩法或新关卡后，按以下对应关系同步：

| `web/` 文件 | Swift 对应文件 |
| --- | --- |
| `levels.js` | `Sources/DundunCore/Models/LevelCatalog.swift` |
| `rules.js`（棋盘与求解） | `Sources/DundunCore/Models/Puzzle.swift`、`Engine/PuzzleSolver.swift` |
| `rules.js`（提示与教学） | `Sources/DundunCore/Engine/HintEngine.swift` |
| `rules.js`（关卡限制） | `Sources/DundunCore/Support/LevelRules.swift` |
| `game.js`（单局逻辑） | `Sources/DundunCore/Engine/GameSession.swift` |
| `game.js`（页面交互） | `App/Features/*` |
| `draw.js`（角色与图标） | `App/SharedUI/DundunArtworkView.swift` |
| `style.css`（配色与排版） | `App/SharedUI/Theme.swift` |
| `*.webp`（插画资源） | `App/Resources/Assets/*.webp` |

## 注意事项

- `App/Resources/Assets/onsen.webp` 为当前新增的温泉插画资源（已与 `web/onsen.webp` 同步保留），后续可作为新章节或首页背景接入。
- 网页版与原生版目前各自保留一份 `.webp` 插画，确保 `web/` 随时独立运行且 `App/` 后续导入 Xcode 无路径问题。
- 所有面向玩家的文案统一使用术语：**吨吨**、**标Z**、**擦掉Z**。
