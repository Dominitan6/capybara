import Foundation

/// 首页背景选项。
public enum HomeBackgroundStyle: String, CaseIterable, Codable, Sendable {
    case beach = "Beach"
    case room = "Room"
    case dynamic = "Chapter"

    public var displayName: String {
        switch self {
        case .beach: "海边午睡"
        case .room: "卧室赖床"
        case .dynamic: "随章节变化"
        }
    }
}

/// 单个主线关卡成绩。
public struct LevelRecord: Codable, Equatable, Sendable {
    public var bestSeconds: Int?
    public var perfect: Bool
    public var completed: Bool

    public init(bestSeconds: Int? = nil, perfect: Bool = false, completed: Bool = true) {
        self.bestSeconds = bestSeconds
        self.perfect = perfect
        self.completed = completed
    }
}

/// 每日挑战单日成绩。
public struct DailyRecord: Codable, Equatable, Sendable {
    public let dateKey: String
    public var won: Bool
    public var elapsedSeconds: Int
    public var mistakes: Int

    public init(dateKey: String, won: Bool, elapsedSeconds: Int, mistakes: Int) {
        self.dateKey = dateKey
        self.won = won
        self.elapsedSeconds = elapsedSeconds
        self.mistakes = mistakes
    }
}

/// 本地持久化进度与设置（对应原网页版 localStorage `dundun.nap.v1`）。
public struct GameProgress: Codable, Equatable, Sendable {
    public var wins: [Int: LevelRecord]
    public var dailyRecords: [String: DailyRecord]
    public var seenTutorials: Set<String>
    public var soundEnabled: Bool
    public var autoMarkZ: Bool
    public var homeStyle: HomeBackgroundStyle

    public init(
        wins: [Int: LevelRecord] = [:],
        dailyRecords: [String: DailyRecord] = [:],
        seenTutorials: Set<String> = [],
        soundEnabled: Bool = true,
        autoMarkZ: Bool = false,
        homeStyle: HomeBackgroundStyle = .beach
    ) {
        self.wins = wins
        self.dailyRecords = dailyRecords
        self.seenTutorials = seenTutorials
        self.soundEnabled = soundEnabled
        self.autoMarkZ = autoMarkZ
        self.homeStyle = homeStyle
    }

    /// 下一关编号（1...30）。
    public var nextLevel: Int {
        for level in 1...LevelCatalog.mainLevels.count {
            if wins[level]?.completed != true {
                return level
            }
        }
        return LevelCatalog.mainLevels.count
    }
}
