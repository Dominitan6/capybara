import Foundation

/// 逻辑推导的单步结果：要么唯一确定一只吨吨，要么共同排除若干格子。
public struct DeductionStep: Equatable, Sendable {
    public let groupIndex: Int
    public let candidateCells: [Int]
    public let placement: Int?
    public let eliminatedCells: [Int]

    public var isExclusion: Bool { !eliminatedCells.isEmpty }
}

/// 完整逻辑解结果。
public struct SolveResult: Equatable, Sendable {
    public let foundCells: [Int]
    public let trace: [DeductionStep]
}

/// 纯逻辑推导求解器（与 `web/rules.js` 的 `step` / `solve` 算法等价）。
public enum PuzzleSolver {
    /// 执行一步可解释的逻辑推导。
    public static func nextStep(
        in puzzle: Puzzle,
        found: [Int],
        excluded: Set<Int>
    ) -> DeductionStep? {
        func isLive(_ index: Int) -> Bool {
            !excluded.contains(index) && found.allSatisfy { !puzzle.conflicts[$0].contains(index) }
        }

        let liveCells = puzzle.cellIDs.filter(isLive)
        let activeGroups: [(index: Int, spots: [Int])] = puzzle.groups.enumerated().compactMap { offset, group in
            let spots = group.filter(isLive)
            return spots.isEmpty ? nil : (offset, spots)
        }

        // 优先：某个组只剩一个可行位置。
        for group in activeGroups where group.spots.count == 1 {
            return DeductionStep(
                groupIndex: group.index,
                candidateCells: group.spots,
                placement: group.spots[0],
                eliminatedCells: []
            )
        }

        // 其次：某个组的所有候选位置共同排斥某些格子。
        for group in activeGroups.sorted(by: { $0.spots.count < $1.spots.count }) {
            let drop = liveCells.filter { cell in
                !group.spots.contains(cell) && group.spots.allSatisfy { puzzle.conflicts[$0].contains(cell) }
            }
            if !drop.isEmpty {
                return DeductionStep(
                    groupIndex: group.index,
                    candidateCells: group.spots,
                    placement: nil,
                    eliminatedCells: drop
                )
            }
        }

        return nil
    }

    /// 完全依靠逻辑推导求解整道棋盘；若需猜试则返回 nil。
    public static func solve(_ puzzle: Puzzle) -> SolveResult? {
        var found: [Int] = []
        var excluded: Set<Int> = []
        var trace: [DeductionStep] = []

        while found.count < puzzle.size {
            guard let step = nextStep(in: puzzle, found: found, excluded: excluded) else {
                return nil
            }
            trace.append(step)
            if step.isExclusion {
                excluded.formUnion(step.eliminatedCells)
            } else if let take = step.placement {
                found.append(take)
            }
        }

        return SolveResult(foundCells: found, trace: trace)
    }

    /// 独立枚举所有合法解（用于测试验证每题唯一解，不复用 conflicts 表）。
    public static func enumerateAllSolutions(for puzzle: Puzzle) -> [[Int]] {
        let n = puzzle.size
        var results: [[Int]] = []

        func backtrack(row: Int, usedCols: [Int], usedColors: [Int]) {
            if row == n {
                let cells = usedCols.enumerated().map { r, c in r * n + c }
                results.append(cells)
                return
            }
            for col in 0..<n {
                let color = puzzle.colors[row * n + col]
                if usedCols.contains(col) || usedColors.contains(color) {
                    continue
                }
                if let lastCol = usedCols.last, abs(col - lastCol) <= 1 {
                    continue
                }
                backtrack(row: row + 1, usedCols: usedCols + [col], usedColors: usedColors + [color])
            }
        }

        backtrack(row: 0, usedCols: [], usedColors: [])
        return results
    }

    /// 检查所有颜色区域是否四邻连通。
    public static func hasConnectedRegions(_ puzzle: Puzzle) -> Bool {
        let n = puzzle.size
        for group in puzzle.groups.prefix(n) {
            guard let start = group.first else { return false }
            let groupSet = Set(group)
            var visited: Set<Int> = [start]
            var queue: [Int] = [start]
            while let current = queue.popLast() {
                let r = current / n
                let c = current % n
                let neighbors = [
                    r > 0 ? current - n : nil,
                    r < n - 1 ? current + n : nil,
                    c > 0 ? current - 1 : nil,
                    c < n - 1 ? current + 1 : nil
                ].compactMap { $0 }
                for next in neighbors where groupSet.contains(next) && !visited.contains(next) {
                    visited.insert(next)
                    queue.append(next)
                }
            }
            if visited.count != group.count {
                return false
            }
        }
        return true
    }
}
