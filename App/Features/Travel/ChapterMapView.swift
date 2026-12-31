import SwiftUI
import DundunCore

/// 章节与 30 关地图视图。
struct ChapterMapView: View {
    @Environment(AppState.self) private var appState
    @State private var selectedChapterID: Int

    init(initialChapterID: Int) {
        _selectedChapterID = State(initialValue: initialChapterID)
    }

    var body: some View {
        let chapter = LevelRules.chapters[selectedChapterID]
        ScrollView {
            VStack(spacing: 20) {
                Picker("章节", selection: $selectedChapterID) {
                    ForEach(LevelRules.chapters) { item in
                        Text(item.title).tag(item.id)
                    }
                }
                .pickerStyle(.segmented)

                LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 12), count: 5), spacing: 12) {
                    ForEach(Array(chapter.levelRange), id: \.self) { level in
                        let record = appState.progress.wins[level]
                        Button {
                            appState.path.append(.game(level: level, isDaily: false))
                        } label: {
                            VStack(spacing: 4) {
                                Text("\(level)")
                                    .font(.headline)
                                if record?.perfect == true {
                                    Image(systemName: "star.fill")
                                        .font(.caption2)
                                        .foregroundStyle(.orange)
                                } else if record?.completed == true {
                                    Image(systemName: "checkmark")
                                        .font(.caption2)
                                }
                            }
                            .frame(maxWidth: .infinity, minHeight: 56)
                            .background(DundunTheme.cardSurface, in: RoundedRectangle(cornerRadius: 14))
                            .overlay(
                                RoundedRectangle(cornerRadius: 14)
                                    .stroke(DundunTheme.boardBorder.opacity(0.25), lineWidth: 1.5)
                            )
                            .foregroundStyle(DundunTheme.ink)
                        }
                    }
                }
            }
            .padding(20)
        }
        .background(DundunTheme.background.ignoresSafeArea())
        .navigationTitle("午睡路线")
    }
}
