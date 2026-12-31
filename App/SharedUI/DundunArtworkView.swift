import SwiftUI

/// 吨吨角色与标记原生视图占位。
/// 后续在 Xcode 中可替换为精细 SwiftUI `Canvas` 绘制或 PDF/SVG 矢量资源。
struct DundunBadgeView: View {
    enum Mood {
        case sleep
        case found
        case panic
    }

    let mood: Mood

    var body: some View {
        ZStack {
            Circle()
                .fill(Color(hex: "#eeab6d"))
                .overlay(
                    Circle().stroke(DundunTheme.boardBorder, lineWidth: 2)
                )
            Text(symbol)
                .font(.system(size: 18, weight: .bold))
                .foregroundStyle(DundunTheme.ink)
        }
        .accessibilityLabel(accessibilityText)
    }

    private var symbol: String {
        switch mood {
        case .sleep: "Z"
        case .found: "豚"
        case .panic: "!"
        }
    }

    private var accessibilityText: String {
        switch mood {
        case .sleep: "打盹中的吨吨"
        case .found: "找到吨吨"
        case .panic: "标错位置"
        }
    }
}
