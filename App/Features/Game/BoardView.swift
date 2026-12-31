import SwiftUI
import DundunCore

/// 棋盘网格视图：点一下标Z/擦掉Z，连点两下寻找吨吨。
/// 后续可在此基础上加入滑动连续标Z/擦掉Z手势。
struct BoardView: View {
    let session: GameSession
    let highlightedCells: Set<Int>
    let targetCells: Set<Int>
    let onToggleZ: (Int) -> Void
    let onReveal: (Int) -> Void

    var body: some View {
        let size = session.puzzle.size
        let columns = Array(repeating: GridItem(.flexible(), spacing: 2), count: size)

        LazyVGrid(columns: columns, spacing: 2) {
            ForEach(session.puzzle.cellIDs, id: \.self) { index in
                cellView(for: index)
            }
        }
        .padding(4)
        .background(DundunTheme.boardBorder, in: RoundedRectangle(cornerRadius: 16))
        .aspectRatio(1, contentMode: .fit)
    }

    private func cellView(for index: Int) -> some View {
        let regionID = session.puzzle.colors[index]
        let fillHex = session.puzzle.color(forRegion: regionID).hex
        let mark = session.mark(at: index)
        let isFocused = highlightedCells.contains(index)
        let isTarget = targetCells.contains(index)

        return ZStack {
            RoundedRectangle(cornerRadius: 6)
                .fill(Color(hex: fillHex))

            switch mark {
            case .empty:
                if isTarget {
                    Text("?")
                        .font(.title3.bold())
                        .foregroundStyle(DundunTheme.ink)
                }
            case .zMark:
                Text("Z")
                    .font(.headline.bold())
                    .foregroundStyle(DundunTheme.ink.opacity(0.65))
            case .found:
                DundunBadgeView(mood: .found)
                    .padding(4)
            }
        }
        .aspectRatio(1, contentMode: .fit)
        .overlay(
            RoundedRectangle(cornerRadius: 6)
                .stroke(
                    isFocused ? DundunTheme.boardBorder : .clear,
                    style: StrokeStyle(lineWidth: 2.5, dash: [5, 3])
                )
        )
        .contentShape(Rectangle())
        .onTapGesture(count: 2) {
            onReveal(index)
        }
        .onTapGesture(count: 1) {
            onToggleZ(index)
        }
    }
}
