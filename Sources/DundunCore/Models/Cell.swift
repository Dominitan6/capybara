import Foundation

/// 棋盘格子坐标。
public struct CellCoordinate: Hashable, Sendable, Codable {
    public let row: Int
    public let column: Int

    public init(row: Int, column: Int) {
        self.row = row
        self.column = column
    }

    public func index(boardSize: Int) -> Int {
        row * boardSize + column
    }
}

/// 区域调色板项（文案与填色同源，确保提示中颜色名称与画面一致）。
public struct RegionColor: Hashable, Sendable {
    public let name: String
    public let hex: String

    public init(name: String, hex: String) {
        self.name = name
        self.hex = hex
    }
}

/// 与 `web/rules.js` 保持同步的区域配色定义。
public enum RegionPalette {
    public static let base: [RegionColor] = [
        RegionColor(name: "蜜桃色", hex: "#ffbcaa"),
        RegionColor(name: "绿色", hex: "#a8dfca"),
        RegionColor(name: "黄色", hex: "#ffe08a"),
        RegionColor(name: "蓝色", hex: "#accdf8"),
        RegionColor(name: "紫色", hex: "#d4baf3"),
        RegionColor(name: "粉色", hex: "#fa9ac7"),
        RegionColor(name: "浅绿色", hex: "#b5dd83"),
        RegionColor(name: "橙色", hex: "#ffa361")
    ]

    public static let starterPink = RegionColor(name: "粉色", hex: "#ffbcaa")

    public static func color(for regionID: Int, boardSize: Int) -> RegionColor {
        if regionID != 0 {
            return base[regionID]
        }
        if boardSize <= 5 {
            return starterPink
        }
        // 在 8x8 之前，第 0 号色块复用橙色以提高辨识度。
        return boardSize < 8 ? base[7] : base[0]
    }
}

/// 玩家在单个格子上的标记状态。
public enum CellMark: String, Sendable, Codable {
    case empty
    case zMark
    case found
}
