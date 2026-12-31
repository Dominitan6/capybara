import SwiftUI
import DundunCore

/// 每日挑战日历与成绩卡视图。
struct DailyCalendarView: View {
    @Environment(AppState.self) private var appState

    private var todayIndex: Int {
        let dayOfYear = Calendar.current.ordinality(of: .day, in: .year, for: Date()) ?? 1
        return (dayOfYear - 1) % LevelCatalog.dailyLevels.count
    }

    var body: some View {
        let todayKey = AppState.todayDateKey()
        let todayRecord = appState.progress.dailyRecords[todayKey]

        VStack(spacing: 20) {
            VStack(spacing: 8) {
                Text("每日挑战")
                    .font(.largeTitle.bold())
                    .foregroundStyle(DundunTheme.ink)
                Text("今日日期：\(todayKey) · 8×8 逻辑题 · 90 秒")
                    .font(.subheadline)
                    .foregroundStyle(DundunTheme.ink.opacity(0.75))
            }

            if let todayRecord {
                VStack(spacing: 6) {
                    Text(todayRecord.won ? "今日已完成" : "今日已尝试")
                        .font(.headline)
                    Text("用时 \(todayRecord.elapsedSeconds) 秒")
                        .font(.subheadline)
                }
                .padding()
                .frame(maxWidth: .infinity)
                .background(DundunTheme.cardSurface, in: RoundedRectangle(cornerRadius: DundunTheme.cornerRadius))
            } else {
                Button {
                    appState.path.append(.game(level: todayIndex, isDaily: true))
                } label: {
                    Text("开始今日挑战")
                        .font(.headline)
                        .frame(maxWidth: .infinity)
                        .padding(.vertical, 14)
                }
                .buttonStyle(.borderedProminent)
                .tint(DundunTheme.accent)
            }

            Spacer()
        }
        .padding(24)
        .background(DundunTheme.background.ignoresSafeArea())
        .navigationTitle("日历印章")
    }
}
