import Foundation
import Observation
import DundunCore

/// 应用内导航路由。
enum AppRoute: Hashable {
    case travel(chapterID: Int)
    case daily
    case game(level: Int, isDaily: Bool)
    case settings
}

/// 全局应用状态（Swift Observation + MVVM）。
@MainActor
@Observable
final class AppState {
    var path: [AppRoute] = []
    var progress: GameProgress

    private let progressStore: ProgressStore
    let soundService: SoundService
    let hapticsService: HapticsService

    init(
        progressStore: ProgressStore = ProgressStore(),
        soundService: SoundService = SoundService(),
        hapticsService: HapticsService = HapticsService()
    ) {
        self.progressStore = progressStore
        self.soundService = soundService
        self.hapticsService = hapticsService
        self.progress = progressStore.load()
    }

    var nextLevel: Int {
        progress.nextLevel
    }

    var activeChapterID: Int {
        LevelRules.chapterIndex(forLevel: nextLevel)
    }

    var currentHomeSceneName: String {
        switch progress.homeStyle {
        case .beach: "beach"
        case .room: "room"
        case .dynamic: LevelRules.chapters[activeChapterID].sceneImageName
        }
    }

    func updateSoundEnabled(_ enabled: Bool) {
        progress.soundEnabled = enabled
        saveProgress()
    }

    func updateAutoMarkZ(_ enabled: Bool) {
        progress.autoMarkZ = enabled
        saveProgress()
    }

    func updateHomeStyle(_ style: HomeBackgroundStyle) {
        progress.homeStyle = style
        saveProgress()
    }

    func recordWin(level: Int, elapsedSeconds: Int, perfect: Bool, isDaily: Bool) {
        if isDaily {
            let key = Self.todayDateKey()
            progress.dailyRecords[key] = DailyRecord(
                dateKey: key,
                won: true,
                elapsedSeconds: elapsedSeconds,
                mistakes: perfect ? 0 : 1
            )
        } else {
            var existing = progress.wins[level] ?? LevelRecord()
            existing.completed = true
            existing.perfect = existing.perfect || perfect
            if let best = existing.bestSeconds {
                existing.bestSeconds = min(best, elapsedSeconds)
            } else {
                existing.bestSeconds = elapsedSeconds
            }
            progress.wins[level] = existing
        }
        saveProgress()
    }

    func playSound(_ effect: SoundService.Effect) {
        guard progress.soundEnabled else { return }
        soundService.play(effect)
    }

    func saveProgress() {
        progressStore.save(progress)
    }

    static func todayDateKey(date: Date = Date()) -> String {
        let components = Calendar.current.dateComponents([.year, .month, .day], from: date)
        let year = components.year ?? 2026
        let month = components.month ?? 1
        let day = components.day ?? 1
        return String(format: "%04d-%02d-%02d", year, month, day)
    }
}
