import Foundation

/// 关卡规则与资源限制配置。
public struct LevelLimits: Equatable, Sendable {
    /// 限制秒数，0 表示不限时。
    public let timeSeconds: Int
    /// 允许失误次数，0 表示不限失误。
    public let maxMistakes: Int
    /// 可用提示次数。
    public let hints: Int

    public init(timeSeconds: Int, maxMistakes: Int, hints: Int) {
        self.timeSeconds = timeSeconds
        self.maxMistakes = maxMistakes
        self.hints = hints
    }
}

/// 章节元数据。
public struct ChapterInfo: Identifiable, Equatable, Sendable {
    public let id: Int
    public let title: String
    public let sceneImageName: String
    public let levelRange: ClosedRange<Int>
    public let postcardImageName: String

    public init(
        id: Int,
        title: String,
        sceneImageName: String,
        levelRange: ClosedRange<Int>,
        postcardImageName: String
    ) {
        self.id = id
        self.title = title
        self.sceneImageName = sceneImageName
        self.levelRange = levelRange
        self.postcardImageName = postcardImageName
    }
}

/// 与 `web/rules.js` 和 `web/game.js` 保持一致的关卡与章节规则。
public enum LevelRules {
    public static let ruleSummary = "每行、每列、每种颜色各有一只吨吨。\n吨吨不能挨着，斜着也不行。"

    public static let chapters: [ChapterInfo] = [
        ChapterInfo(id: 0, title: "不想起床", sceneImageName: "room", levelRange: 1...10, postcardImageName: "card10"),
        ChapterInfo(id: 1, title: "春日野餐", sceneImageName: "picnic", levelRange: 11...20, postcardImageName: "card20"),
        ChapterInfo(id: 2, title: "海风吹吹", sceneImageName: "beach", levelRange: 21...30, postcardImageName: "card30")
    ]

    public static func chapterIndex(forLevel level: Int) -> Int {
        max(0, min(chapters.count - 1, (level - 1) / 10))
    }

    public static func limits(level: Int, boardSize: Int, isDaily: Bool = false) -> LevelLimits {
        if !isDaily && level <= 10 {
            return LevelLimits(timeSeconds: 0, maxMistakes: 0, hints: 3)
        }
        let time: Int
        if isDaily {
            time = 90
        } else if level % 10 == 0 {
            time = 90
        } else {
            time = 40 + (boardSize - 6) * 10 + ((level - 1) % 10 >= 6 ? 5 : 0)
        }
        let lives = boardSize <= 6 ? 3 : (boardSize <= 8 ? 4 : 5)
        return LevelLimits(timeSeconds: time, maxMistakes: lives, hints: 1)
    }

    /// 判断当前关卡是否启用自动标Z（第 2、3 关强制开启；第 4 关起由设置项控制）。
    public static func shouldAutoMarkZ(level: Int, isDaily: Bool, userSetting: Bool) -> Bool {
        if !isDaily && (level == 2 || level == 3) {
            return true
        }
        if !isDaily && level == 1 {
            return false
        }
        return userSetting
    }
}
