import SwiftUI
import DundunCore

/// 过关/失败结算弹窗视图。
struct ResultSheetView: View {
    let level: Int
    let isDaily: Bool
    let outcome: GameOutcome
    let onReplay: () -> Void
    let onClose: () -> Void

    var body: some View {
        VStack(spacing: 20) {
            Text(title)
                .font(.title.bold())
                .foregroundStyle(DundunTheme.ink)

            Text(subtitle)
                .font(.subheadline)
                .foregroundStyle(DundunTheme.ink.opacity(0.75))
                .multilineTextAlignment(.center)

            HStack(spacing: 12) {
                Button("再玩一次", action: onReplay)
                    .buttonStyle(.bordered)
                    .tint(DundunTheme.ink)

                Button("返回", action: onClose)
                    .buttonStyle(.borderedProminent)
                    .tint(DundunTheme.accent)
            }
        }
        .padding(28)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(DundunTheme.background.ignoresSafeArea())
        .presentationDetents([.medium])
    }

    private var title: String {
        switch outcome {
        case .won(let perfect, _):
            perfect ? "完美通关" : "找到所有吨吨啦"
        case .lost(let reason):
            reason.rawValue
        default:
            isDaily ? "每日挑战" : "第 \(level) 关"
        }
    }

    private var subtitle: String {
        switch outcome {
        case .won(_, let elapsed):
            "用时 \(elapsed) 秒。" + (level % 10 == 0 && !isDaily ? "明信片已解锁！" : "")
        case .lost:
            "休息一下，再来试试看吧。"
        default:
            ""
        }
    }
}
