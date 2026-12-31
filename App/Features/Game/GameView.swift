import SwiftUI
import DundunCore

/// 对局主界面：整合 `GameSession`、棋盘视图、提示条与结算弹窗。
struct GameView: View {
    @Environment(AppState.self) private var appState
    @Environment(\.dismiss) private var dismiss

    let level: Int
    let isDaily: Bool

    @State private var session: GameSession?
    @State private var activeHint: HintMessage?
    @State private var showResult = false

    var body: some View {
        VStack(spacing: 16) {
            if let session {
                headerBar(for: session)

                if let activeHint {
                    CoachBannerView(message: activeHint.text) {
                        self.activeHint = nil
                    }
                }

                BoardView(
                    session: session,
                    highlightedCells: Set(activeHint?.focusCells ?? []),
                    targetCells: targetCellSet(from: activeHint),
                    onToggleZ: { index in
                        self.session?.toggleZMark(at: index)
                        appState.playSound(.markZ)
                        appState.hapticsService.tap()
                    },
                    onReveal: { index in
                        handleReveal(at: index)
                    }
                )
                .padding(.horizontal, 12)

                bottomBar(for: session)
            } else {
                Text("题面加载失败")
                    .foregroundStyle(DundunTheme.ink)
            }
        }
        .padding(.vertical, 12)
        .background(DundunTheme.background.ignoresSafeArea())
        .navigationTitle(isDaily ? "每日挑战" : "第 \(level) 关")
        .task {
            setupSession()
        }
        .sheet(isPresented: $showResult) {
            if let session {
                ResultSheetView(
                    level: level,
                    isDaily: isDaily,
                    outcome: session.outcome,
                    onReplay: {
                        showResult = false
                        setupSession()
                    },
                    onClose: {
                        showResult = false
                        dismiss()
                    }
                )
            }
        }
    }

    private func setupSession() {
        let puzzle = isDaily
            ? LevelCatalog.dailyPuzzle(index: level)
            : LevelCatalog.puzzle(forLevel: level)
        guard let puzzle else { return }
        session = GameSession(
            level: level,
            puzzle: puzzle,
            isDaily: isDaily,
            userAutoMarkZ: appState.progress.autoMarkZ
        )
        activeHint = isDaily
            ? nil
            : HintEngine.technique(for: puzzle, level: level, found: [], marks: [])
    }

    private func handleReveal(at index: Int) {
        guard var current = session else { return }
        let result = current.revealDundun(at: index)
        session = current

        switch result {
        case .ignored:
            return
        case .found(_, let didWin):
            appState.playSound(didWin ? .win : .found)
            appState.hapticsService.found()
            if didWin, case .won(let perfect, let elapsed) = current.outcome {
                appState.recordWin(level: level, elapsedSeconds: elapsed, perfect: perfect, isDaily: isDaily)
                showResult = true
            }
        case .mistake(_, let didLose):
            appState.playSound(.wrong)
            appState.hapticsService.mistake()
            if didLose {
                showResult = true
            }
        }
    }

    private func targetCellSet(from hint: HintMessage?) -> Set<Int> {
        guard let hint else { return [] }
        var set = Set(hint.targetCells)
        if let target = hint.targetCell {
            set.insert(target)
        }
        return set
    }

    private func headerBar(for session: GameSession) -> some View {
        HStack(spacing: 16) {
            if let remaining = session.remainingSeconds {
                Label("\(remaining)s", systemImage: "clock")
            } else {
                Label("不限时", systemImage: "clock")
            }

            if let lives = session.remainingLives {
                Label("\(lives)", systemImage: "heart.fill")
            } else {
                Label("练习", systemImage: "sparkles")
            }

            Spacer()

            Text("\(session.foundCells.count)/\(session.puzzle.size)")
                .font(.headline.monospacedDigit())
        }
        .font(.subheadline.weight(.semibold))
        .foregroundStyle(DundunTheme.ink)
        .padding(.horizontal, 20)
    }

    private func bottomBar(for session: GameSession) -> some View {
        HStack(spacing: 12) {
            Button {
                activeHint = self.session?.requestHint()
            } label: {
                Label("提示 (\(session.hintsRemaining))", systemImage: "lightbulb.fill")
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 12)
            }
            .buttonStyle(.borderedProminent)
            .tint(DundunTheme.accent)
            .disabled(session.hintsRemaining == 0)

            Button {
                setupSession()
            } label: {
                Label("重玩", systemImage: "arrow.counterclockwise")
                    .padding(.vertical, 12)
                    .padding(.horizontal, 16)
            }
            .buttonStyle(.bordered)
            .tint(DundunTheme.ink)
        }
        .padding(.horizontal, 20)
    }
}
