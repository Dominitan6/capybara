import Foundation

/// 提示或教学引导内容。
public struct HintMessage: Equatable, Sendable {
    public let focusCells: [Int]
    public let targetCell: Int?
    public let targetCells: [Int]
    public let text: String
    public let gestureHint: GestureHint?

    public enum GestureHint: String, Sendable {
        case tapOnce
        case tapTwice
    }

    public init(
        focusCells: [Int],
        targetCell: Int? = nil,
        targetCells: [Int] = [],
        text: String,
        gestureHint: GestureHint? = nil
    ) {
        self.focusCells = focusCells
        self.targetCell = targetCell
        self.targetCells = targetCells
        self.text = text
        self.gestureHint = gestureHint
    }
}

/// 提示与教学文案引擎（文案遵循玩家术语：吨吨 / 标Z / 擦掉Z）。
public enum HintEngine {
    private struct LinePattern {
        let fromLine: Bool
        let axis: String
        let colorName: String
        let outsideCells: [Int]
    }

    /// 根据当前棋盘状态生成一条可执行提示。
    public static func clue(
        for puzzle: Puzzle,
        found: [Int],
        marks: [Int],
        answer: [Int]
    ) -> HintMessage? {
        if let wrong = marks.first(where: { answer.contains($0) }) {
            let rowGroup = puzzle.groups[puzzle.size + puzzle.row(of: wrong)]
            return HintMessage(
                focusCells: rowGroup,
                text: "虚线框里有个Z标错了。点一下标错的格子，擦掉Z。"
            )
        }

        guard let step = PuzzleSolver.nextStep(in: puzzle, found: found, excluded: Set(marks)) else {
            return nil
        }

        if !step.isExclusion, let cell = step.placement {
            let areas = puzzle.areaIDs(forCell: cell)
            if let visible = areas.first(where: { key in
                puzzle.groups[key].allSatisfy { $0 == cell || marks.contains($0) }
            }) {
                let reason = puzzle.groups[visible].count == 1 ? "只有这一格。" : "只剩这一格了。"
                return HintMessage(
                    focusCells: [cell],
                    text: puzzle.areaName(forGroup: visible) + reason + "吨吨一定藏在这里！"
                )
            }

            if let target = puzzle.groups[step.groupIndex].first(where: { $0 != cell && !marks.contains($0) }),
               let neighbor = found.first(where: { puzzle.conflicts[$0].contains(target) }) {
                let shared = puzzle.areaIDs(forCell: target).first { puzzle.groups[$0].contains(neighbor) }
                let reason: String
                if let shared {
                    reason = puzzle.areaName(forGroup: shared) + "已经有一只吨吨了。"
                } else {
                    reason = "问号格就在这只吨吨的斜对角。"
                }
                return HintMessage(
                    focusCells: [neighbor],
                    targetCell: target,
                    text: reason + "点一下问号格，标Z。"
                )
            }
        }

        let spots = step.candidateCells
        let drop = step.eliminatedCells

        if let pattern = linePattern(puzzle: puzzle, groupIndex: step.groupIndex, spots: spots),
           let target = drop.first(where: { pattern.outsideCells.contains($0) }) {
            let text = pattern.fromLine
                ? "这\(pattern.axis)只剩\(pattern.colorName)格子能藏吨吨。问号格也是\(pattern.colorName)，可以标Z。"
                : "\(pattern.colorName)的吨吨一定在这\(pattern.axis)。问号格也在这\(pattern.axis)，可以标Z。"
            return HintMessage(focusCells: spots, targetCell: target, text: text)
        }

        if let near = drop.first(where: { cell in
            spots.allSatisfy {
                abs(puzzle.row(of: cell) - puzzle.row(of: $0)) <= 1
                    && abs(puzzle.column(of: cell) - puzzle.column(of: $0)) <= 1
            }
        }) {
            return HintMessage(
                focusCells: spots,
                targetCell: near,
                text: "虚线框里一定有一只吨吨。问号格挨着所有虚线框，可以标Z。"
            )
        }

        guard let fallback = drop.first else { return nil }
        return HintMessage(
            focusCells: spots,
            targetCell: fallback,
            text: "虚线框里一定有一只吨吨。问号格里还能再藏一只吨吨吗？"
        )
    }

    /// 技巧教学提示（第 10、13、15、17、19、20 关）。
    public static func technique(
        for puzzle: Puzzle,
        level: Int,
        found: [Int],
        marks: [Int]
    ) -> HintMessage? {
        let kind: String? = switch level {
        case 10: "row"
        case 13: "inColumn"
        case 15: "inRow"
        case 17: "column"
        case 19, 20: "near"
        default: nil
        }
        guard let kind else { return nil }
        if level == 20 ? found.isEmpty : !found.isEmpty {
            return nil
        }

        func isLive(_ index: Int) -> Bool {
            found.allSatisfy { !puzzle.conflicts[$0].contains(index) }
        }

        let n = puzzle.size
        for k in 0..<(3 * n) {
            let focus = puzzle.groups[k].filter(isLive)
            if focus.count < 2 || focus.contains(where: { marks.contains($0) }) {
                continue
            }
            if kind == "near" {
                if k >= n || focus.count != 2 { continue }
                let targets = puzzle.cellIDs.filter { i in
                    isLive(i)
                        && !marks.contains(i)
                        && !focus.contains(i)
                        && focus.allSatisfy { j in
                            abs(puzzle.column(of: i) - puzzle.column(of: j)) <= 1
                                && abs(puzzle.row(of: i) - puzzle.row(of: j)) <= 1
                        }
                }
                if !targets.isEmpty {
                    return HintMessage(
                        focusCells: focus,
                        targetCells: targets,
                        text: "两个虚线框里一定有一只吨吨。问号格挨着两个虚线框，都可以标Z。"
                    )
                }
                continue
            }

            guard let shared = linePattern(puzzle: puzzle, groupIndex: k, spots: focus) else {
                continue
            }
            let actual = shared.fromLine
                ? (shared.axis == "行" ? "row" : "column")
                : (shared.axis == "行" ? "inRow" : "inColumn")
            guard actual == kind else { continue }

            let targets = shared.outsideCells.filter { !marks.contains($0) }
            guard !targets.isEmpty else { continue }
            let text = shared.fromLine
                ? "这一\(shared.axis)都是\(shared.colorName)，\(shared.colorName)的吨吨一定在这一\(shared.axis)。其他\(shared.axis)的\(shared.colorName)格子都可以标Z。"
                : "\(shared.colorName)格子都在这\(shared.axis)，\(shared.colorName)的吨吨一定在这\(shared.axis)。这一\(shared.axis)里其他颜色的格子都可以标Z。"
            return HintMessage(focusCells: focus, targetCells: targets, text: text)
        }
        return nil
    }

    private static func linePattern(
        puzzle: Puzzle,
        groupIndex: Int,
        spots: [Int]
    ) -> LinePattern? {
        guard spots.count >= 2, let first = spots.first else { return nil }
        let n = puzzle.size
        let fromLine = groupIndex >= n
        let other: Int
        if fromLine {
            other = puzzle.colors[first]
        } else if spots.allSatisfy({ puzzle.column(of: $0) == puzzle.column(of: first) }) {
            other = 2 * n + puzzle.column(of: first)
        } else {
            other = n + puzzle.row(of: first)
        }
        guard spots.allSatisfy({ puzzle.groups[other].contains($0) }) else { return nil }
        let axis = (fromLine ? groupIndex : other) >= 2 * n ? "列" : "行"
        let colorName = puzzle.colorName(forRegion: puzzle.colors[first])
        let outside = puzzle.groups[other].filter { !spots.contains($0) }
        return LinePattern(fromLine: fromLine, axis: axis, colorName: colorName, outsideCells: outside)
    }
}
