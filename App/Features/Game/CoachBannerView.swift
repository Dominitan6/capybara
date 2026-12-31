import SwiftUI

/// 新手教学与提示文案横幅。
struct CoachBannerView: View {
    let message: String
    let onDismiss: () -> Void

    var body: some View {
        HStack(alignment: .top, spacing: 10) {
            Text(message)
                .font(.subheadline)
                .foregroundStyle(DundunTheme.ink)
                .frame(maxWidth: .infinity, alignment: .leading)

            Button(action: onDismiss) {
                Image(systemName: "xmark.circle.fill")
                    .foregroundStyle(DundunTheme.ink.opacity(0.5))
            }
            .accessibilityLabel("关闭提示")
        }
        .padding(12)
        .background(DundunTheme.cardSurface, in: RoundedRectangle(cornerRadius: 14))
        .padding(.horizontal, 16)
    }
}
