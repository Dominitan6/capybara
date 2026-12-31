import SwiftUI

/// 原生设计令牌与配色定义，与网页版暖色调视觉保持一致。
enum DundunTheme {
    static let background = Color(hex: "#fff0ca")
    static let cardSurface = Color(hex: "#fffaf0")
    static let ink = Color(hex: "#5b321d")
    static let accent = Color(hex: "#ff9b54")
    static let boardBorder = Color(hex: "#733c25")
    static let softShadow = Color(hex: "#c99a6b").opacity(0.28)
    static let cornerRadius: CGFloat = 18
}

extension Color {
    init(hex: String) {
        let cleaned = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var value: UInt64 = 0
        Scanner(string: cleaned).scanHexInt64(&value)
        let r = Double((value >> 16) & 0xFF) / 255
        let g = Double((value >> 8) & 0xFF) / 255
        let b = Double(value & 0xFF) / 255
        self.init(red: r, green: g, blue: b)
    }
}
