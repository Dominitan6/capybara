import SwiftUI

/// 《水豚去哪了》原生 iOS SwiftUI 应用入口。
@main
struct DundunApp: App {
    @State private var appState = AppState()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(appState)
                .preferredColorScheme(.light)
        }
    }
}

/// 根路由视图，管理首页、章节地图、每日挑战、对局和设置之间的切换。
struct RootView: View {
    @Environment(AppState.self) private var appState

    var body: some View {
        NavigationStack(path: Bindable(appState).path) {
            HomeView()
                .navigationDestination(for: AppRoute.self) { route in
                    switch route {
                    case .travel(let chapterID):
                        ChapterMapView(initialChapterID: chapterID)
                    case .daily:
                        DailyCalendarView()
                    case .game(let level, let isDaily):
                        GameView(level: level, isDaily: isDaily)
                    case .settings:
                        SettingsView()
                    }
                }
        }
    }
}
