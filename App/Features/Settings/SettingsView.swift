import SwiftUI
import DundunCore

/// 设置视图：音效、自动标Z、首页背景与玩法说明。
struct SettingsView: View {
    @Environment(AppState.self) private var appState

    var body: some View {
        Form {
            Section("偏好设置") {
                Toggle("音效", isOn: Binding(
                    get: { appState.progress.soundEnabled },
                    set: { appState.updateSoundEnabled($0) }
                ))
                Toggle("自动标Z（第 4 关起生效）", isOn: Binding(
                    get: { appState.progress.autoMarkZ },
                    set: { appState.updateAutoMarkZ($0) }
                ))
                Picker("首页背景", selection: Binding(
                    get: { appState.progress.homeStyle },
                    set: { appState.updateHomeStyle($0) }
                )) {
                    ForEach(HomeBackgroundStyle.allCases, id: \.self) { style in
                        Text(style.displayName).tag(style)
                    }
                }
            }

            Section("玩法规则") {
                Text(LevelRules.ruleSummary)
                    .font(.subheadline)
                Text("点一下标Z，再点一下擦掉Z。连点两下找到吨吨。")
                    .font(.footnote)
                    .foregroundStyle(.secondary)
            }
        }
        .navigationTitle("设置")
    }
}
