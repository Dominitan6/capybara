import SwiftUI
import DundunCore

/// 首页视图：展示当前主题背景、继续闯关、章节地图与每日挑战入口。
struct HomeView: View {
    @Environment(AppState.self) private var appState

    var body: some View {
        ZStack {
            DundunTheme.background.ignoresSafeArea()

            VStack(spacing: 20) {
                HStack {
                    Button {
                        appState.path.append(.daily)
                    } label: {
                        Label("每日挑战", systemImage: "calendar")
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(DundunTheme.cardSurface)
                    .foregroundStyle(DundunTheme.ink)

                    Spacer()

                    Button {
                        appState.path.append(.settings)
                    } label: {
                        Image(systemName: "gearshape.fill")
                            .font(.title3)
                            .foregroundStyle(DundunTheme.ink)
                            .padding(10)
                            .background(DundunTheme.cardSurface, in: Circle())
                    }
                    .accessibilityLabel("设置")
                }

                Spacer()

                VStack(spacing: 8) {
                    Text("水豚去哪了")
                        .font(.system(size: 38, weight: .black, design: .rounded))
                        .foregroundStyle(DundunTheme.ink)
                    Text("吨吨的午睡旅行 · 背景：\(appState.currentHomeSceneName)")
                        .font(.subheadline)
                        .foregroundStyle(DundunTheme.ink.opacity(0.75))
                }

                Spacer()

                VStack(spacing: 12) {
                    Button {
                        appState.path.append(.game(level: appState.nextLevel, isDaily: false))
                    } label: {
                        Text("继续第 \(appState.nextLevel) 关")
                            .font(.headline)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 14)
                    }
                    .buttonStyle(.borderedProminent)
                    .tint(DundunTheme.accent)

                    Button {
                        appState.path.append(.travel(chapterID: appState.activeChapterID))
                    } label: {
                        Text("章节地图")
                            .font(.headline)
                            .frame(maxWidth: .infinity)
                            .padding(.vertical, 12)
                    }
                    .buttonStyle(.bordered)
                    .tint(DundunTheme.ink)
                }
            }
            .padding(24)
        }
        .toolbar(.hidden, for: .navigationBar)
    }
}
