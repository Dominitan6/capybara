import Testing
@testable import DundunCore

@Suite("DundunCore 核心逻辑与题库验证")
struct DundunCoreTests {
    @Test("所有 30 个主线关卡与 31 个每日题面均连通、唯一解且可逻辑推导")
    func allPuzzlesAreValidAndUnique() throws {
        #expect(LevelCatalog.mainLevels.count == 30)
        #expect(LevelCatalog.dailyLevels.count == 31)

        let allCodes = LevelCatalog.mainLevels + LevelCatalog.dailyLevels
        #expect(Set(allCodes).count == allCodes.count)

        for code in allCodes {
            let puzzle = try #require(Puzzle(code: code))
            #expect(PuzzleSolver.hasConnectedRegions(puzzle))

            let solved = try #require(PuzzleSolver.solve(puzzle))
            let enumerated = PuzzleSolver.enumerateAllSolutions(for: puzzle)
            #expect(enumerated == [solved.foundCells.sorted()])

            for stepIndex in 0..<puzzle.size {
                let partialFound = Array(solved.foundCells.prefix(stepIndex))
                let hint = try #require(
                    HintEngine.clue(for: puzzle, found: partialFound, marks: [], answer: solved.foundCells)
                )
                #expect(!hint.focusCells.isEmpty)
                #expect(!hint.text.isEmpty)
            }

            let wrongHint = try #require(
                HintEngine.clue(for: puzzle, found: [], marks: [solved.foundCells[0]], answer: solved.foundCells)
            )
            #expect(wrongHint.text.contains("Z标错了"))
        }
    }

    @Test("前 10 关仅使用单格推导，关卡限制符合规则")
    func levelLimitsAndDifficulty() throws {
        for level in 1...10 {
            let puzzle = try #require(LevelCatalog.puzzle(forLevel: level))
            let solved = try #require(PuzzleSolver.solve(puzzle))
            #expect(puzzle.size <= 6)
            #expect(solved.trace.count == puzzle.size)
        }

        for level in [20, 30] {
            let puzzle = try #require(LevelCatalog.puzzle(forLevel: level))
            let solved = try #require(PuzzleSolver.solve(puzzle))
            #expect(solved.trace.count >= puzzle.size + 4)
            #expect(LevelRules.limits(level: level, boardSize: puzzle.size).timeSeconds == 90)
        }

        #expect(LevelRules.limits(level: 10, boardSize: 6) == LevelLimits(timeSeconds: 0, maxMistakes: 0, hints: 3))
        #expect(LevelRules.limits(level: 11, boardSize: 6) == LevelLimits(timeSeconds: 40, maxMistakes: 3, hints: 1))
        #expect(LevelRules.limits(level: 1, boardSize: 8, isDaily: true) == LevelLimits(timeSeconds: 90, maxMistakes: 4, hints: 1))
    }

    @Test("颜色名称与填色在所有棋盘内保持唯一")
    func paletteUniqueness() throws {
        for code in LevelCatalog.mainLevels + LevelCatalog.dailyLevels {
            let puzzle = try #require(Puzzle(code: code))
            let colors = (0..<puzzle.size).map { puzzle.color(forRegion: $0) }
            #expect(Set(colors.map(\.hex)).count == puzzle.size)
            #expect(Set(colors.map(\.name)).count == puzzle.size)
        }
    }

    @Test("单色行/列技巧教学提示准确")
    func singleColorLineTechniqueHints() throws {
        let level10 = try #require(LevelCatalog.puzzle(forLevel: 10))
        let tip10 = try #require(HintEngine.technique(for: level10, level: 10, found: [], marks: []))
        #expect(tip10.text == "这一行都是绿色，绿色的吨吨一定在这一行。其他行的绿色格子都可以标Z。")

        let level17 = try #require(LevelCatalog.puzzle(forLevel: 17))
        let tip17 = try #require(HintEngine.technique(for: level17, level: 17, found: [], marks: []))
        #expect(tip17.text == "这一列都是黄色，黄色的吨吨一定在这一列。其他列的黄色格子都可以标Z。")
    }

    @Test("GameSession 状态机支持标Z、自动标Z、失误与通关结算")
    func gameSessionLifecycle() throws {
        let puzzle = try #require(LevelCatalog.puzzle(forLevel: 2))
        var session = try #require(GameSession(level: 2, puzzle: puzzle, isDaily: false, userAutoMarkZ: false))
        #expect(session.autoMarkZ == true)

        let firstAnswer = session.solution[0]
        session.toggleZMark(at: firstAnswer)
        #expect(session.mark(at: firstAnswer) == .zMark)
        session.toggleZMark(at: firstAnswer)
        #expect(session.mark(at: firstAnswer) == .empty)

        let wrongCell = try #require(puzzle.cellIDs.first { !session.solution.contains($0) })
        if case .mistake(_, let didLose) = session.revealDundun(at: wrongCell) {
            #expect(!didLose)
            #expect(session.mistakes == 1)
            #expect(session.mark(at: wrongCell) == .zMark)
        } else {
            Issue.record("预期返回失误结果")
        }

        for (offset, cell) in session.solution.enumerated() {
            let result = session.revealDundun(at: cell)
            let isLast = offset == session.solution.count - 1
            if case .found(_, let didWin) = result {
                #expect(didWin == isLast)
            } else {
                Issue.record("预期找到吨吨")
            }
        }

        if case .won(let perfect, _) = session.outcome {
            #expect(!perfect)
        } else {
            Issue.record("预期进入通关状态")
        }
    }
}
