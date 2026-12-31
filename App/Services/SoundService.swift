import Foundation
#if canImport(AudioToolbox)
import AudioToolbox
#endif

/// 原生音效服务（后续可替换为 `.caf` / `.wav` 音频资源与 `AVAudioEngine`）。
@MainActor
final class SoundService {
    enum Effect {
        case markZ
        case eraseZ
        case found
        case wrong
        case win
    }

    func play(_ effect: Effect) {
        #if canImport(AudioToolbox)
        switch effect {
        case .markZ, .eraseZ:
            AudioServicesPlaySystemSound(1104)
        case .found:
            AudioServicesPlaySystemSound(1057)
        case .wrong:
            AudioServicesPlaySystemSound(1053)
        case .win:
            AudioServicesPlaySystemSound(1025)
        }
        #endif
    }
}
