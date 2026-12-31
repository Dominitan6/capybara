import Foundation

/// 单局游戏结算状态。
public enum GameOutcome: Equatable, Sendable {
    case playing
    case paused
    case won(perfect: Bool, elapsedSeconds: Int)
    case lost(reason: LossReason)

    public enum LossReason: String, Sendable {
        case timeUp = "时间到了"
        case outOfLives = "失误次数用完了"
    }
}

/// 单次点击寻找吨吨的结果。
public enum RevealResult: Equatable, Sendable {
    case ignored
    case found(autoMarkedCells: [Int], didWin: Bool)
    case mistake(remainingLives: Int?, didLose: Bool)
}

/// 单局纯逻辑状态机，便于在 SwiftUI 视图与单元测试间复用。
public struct GameSession: Sendable {
    public let level: Int
    public let isDaily: Bool
    public let puzzle: Puzzle
    public let solution: [Int]
    public let limits: LevelLimits
    public let autoMarkZ: Bool

    public private(set) var foundCells: Set<Int> = []
    public private(set) var markedZCells: Set<Int> = []
    public private(set) var mistakes: Int = 0
    public private(set) var hintsRemaining: Int
    public private(set) var elapsedSeconds: Int = 0
    public private(set) var outcome: GameOutcome = .playing

    public init?(
        level: Int,
        puzzle: Puzzle,
        isDaily: Bool = false,
        userAutoMarkZ: Bool = false
    ) {
        guard let solved = PuzzleSolver.solve(puzzle) else { return nil }
        self.level = level
        self.isDaily = isDaily
        self.puzzle = puzzle
        self.solution = solved.foundCells
        self.limits = LevelRules.limits(level: level, boardSize: puzzle.size, isDaily: isDaily)
        self.autoMarkZ = LevelRules.shouldAutoMarkZ(level: level, isDaily: isDaily, userSetting: userAutoMarkZ)
        self.hintsRemaining = limits.hints
    }

    public func mark(at index: Int) -> CellMark {
        if foundCells.contains(index) { return .found }
        if markedZCells.contains(index) { return .zMark }
        return .empty
    }

    public var remainingSeconds: Int? {
        guard limits.timeSeconds > 0 else { return nil }
        return max(0, limits.timeSeconds - elapsedSeconds)
    }

    public var remainingLives: Int? {
        guard limits.maxMistakes > 0 else { return nil }
        return max(0, limits.maxMistakes - mistakes)
    }

    /// 标Z或擦掉Z。
    public mutating func setZMark(_ shouldMark: Bool, for cells: [Int]) {
        guard outcome == .playing else { return }
        for cell in cells where !foundCells.contains(cell) && puzzle.cellIDs.contains(cell) {
            if shouldMark {
                markedZCells.insert(cell)
            } else {
                markedZCells.remove(cell)
            }
        }
    }

    /// 切换单格Z状态。
    public mutating func toggleZMark(at index: Int) {
        setZMark(!markedZCells.contains(index), for: [index])
    }

    /// 尝试在指定格子寻找吨吨（对应双击操作）。
    public mutating func revealDundun(at index: Int) -> RevealResult {
        guard outcome == .playing,
              puzzle.cellIDs.contains(index),
              !foundCells.contains(index) else {
            return .ignored
        }

        if solution.contains(index) {
            markedZCells.remove(index)
            foundCells.insert(index)

            var autoMarked: [Int] = []
            if autoMarkZ {
                for conflictCell in puzzle.conflicts[index]
                where conflictCell != index
                    && !foundCells.contains(conflictCell)
                    && !markedZCells.contains(conflictCell) {
                    markedZCells.insert(conflictCell)
                    autoMarked.append(conflictCell)
                }
            }

            if foundCells.count == puzzle.size {
                outcome = .won(perfect: mistakes == 0, elapsedSeconds: elapsedSeconds)
                return .found(autoMarkedCells: autoMarked, didWin: true)
            }
            return .found(autoMarkedCells: autoMarked, didWin: false)
        } else {
            mistakes += 1
            markedZCells.insert(index)
            if limits.maxMistakes > 0 && mistakes >= limits.maxMistakes {
                outcome = .lost(reason: .outOfLives)
                return .mistake(remainingLives: 0, didLose: true)
            }
            return .mistake(remainingLives: remainingLives, didLose: false)
        }
    }

    /// 消耗一次提示并返回当前引导文案。
    public mutating func requestHint() -> HintMessage? {
        guard outcome == .playing, hintsRemaining > 0 else { return nil }
        guard let message = HintEngine.clue(
            for: puzzle,
            found: Array(foundCells),
            marks: Array(markedZCells),
            answer: solution
        ) else {
            return nil
        }
        hintsRemaining -= 1
        return message
    }

    /// 推进计时器（每秒调用）。
    public mutating func tick(seconds: Int = 1) {
        guard outcome == .playing, seconds > 0 else { return }
        elapsedSeconds += seconds
        if limits.timeSeconds > 0 && elapsedSeconds >= limits.timeSeconds {
            elapsedSeconds = limits.timeSeconds
            outcome = .lost(reason: .timeUp)
        }
    }

    public mutating func setPaused(_ paused: Bool) {
        if paused, outcome == .playing {
            outcome = .paused
        } else if !paused, outcome == .paused {
            outcome = .playing
        }
    }
}
