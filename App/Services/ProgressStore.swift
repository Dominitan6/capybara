import Foundation
import DundunCore

/// 本地进度持久化服务（替代网页版 `localStorage`）。
final class ProgressStore: Sendable {
    private let storageKey = "dundun.nap.v1"

    func load() -> GameProgress {
        guard let data = UserDefaults.standard.data(forKey: storageKey),
              let decoded = try? JSONDecoder().decode(GameProgress.self, from: data) else {
            return GameProgress()
        }
        return decoded
    }

    func save(_ progress: GameProgress) {
        guard let data = try? JSONEncoder().encode(progress) else { return }
        UserDefaults.standard.set(data, forKey: storageKey)
    }
}
