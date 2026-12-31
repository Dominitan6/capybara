import Foundation

/// 单道解谜棋盘的数据结构。
/// 每个字符编码一个区域编号（0...n-1），不直接存储隐藏答案。
public struct Puzzle: Sendable, Equatable {
    public let code: String
    public let size: Int
    public let colors: [Int]
    public let cellIDs: [Int]
    /// 依次为：前 n 个颜色区域、中间 n 行、最后 n 列。
    public let groups: [[Int]]
    /// 每个格子互相排斥（同行/同列/同色/斜对角）的所有格子集合。
    public let conflicts: [Set<Int>]

    public init?(code: String) {
        let parsedColors = code.compactMap { Int(String($0)) }
        guard parsedColors.count == code.count, !parsedColors.isEmpty else {
            return nil
        }
        let n = Int(Double(parsedColors.count).squareRoot())
        guard n * n == parsedColors.count, n > 0 else {
            return nil
        }
        guard parsedColors.allSatisfy({ $0 >= 0 && $0 < n }) else {
            return nil
        }

        self.code = code
        self.size = n
        self.colors = parsedColors
        let ids = Array(0..<(n * n))
        self.cellIDs = ids

        var builtGroups: [[Int]] = []
        builtGroups.reserveCapacity(n * 3)
        // 颜色分组
        for c in 0..<n {
            builtGroups.append(ids.filter { parsedColors[$0] == c })
        }
        // 行分组
        for r in 0..<n {
            builtGroups.append(ids.filter { $0 / n == r })
        }
        // 列分组
        for col in 0..<n {
            builtGroups.append(ids.filter { $0 % n == col })
        }
        self.groups = builtGroups

        var builtConflicts: [Set<Int>] = []
        builtConflicts.reserveCapacity(ids.count)
        for i in ids {
            let ri = i / n
            let ci = i % n
            let colorI = parsedColors[i]
            let hit = ids.filter { j in
                let rj = j / n
                let cj = j % n
                return colorI == parsedColors[j]
                    || ri == rj
                    || ci == cj
                    || (abs(ri - rj) == 1 && abs(ci - cj) == 1)
            }
            builtConflicts.append(Set(hit))
        }
        self.conflicts = builtConflicts
    }

    public func row(of index: Int) -> Int { index / size }
    public func column(of index: Int) -> Int { index % size }

    public func color(forRegion regionID: Int) -> RegionColor {
        RegionPalette.color(for: regionID, boardSize: size)
    }

    public func colorName(forRegion regionID: Int) -> String {
        color(forRegion: regionID).name
    }

    public func areaIDs(forCell index: Int) -> [Int] {
        [colors[index], size + row(of: index), 2 * size + column(of: index)]
    }

    public func areaName(forGroup groupIndex: Int) -> String {
        if groupIndex < size {
            return colorName(forRegion: groupIndex)
        }
        let numerals = ["一", "二", "三", "四", "五", "六", "七", "八"]
        let offset = groupIndex % size
        let label = offset < numerals.count ? numerals[offset] : "\(offset + 1)"
        return "第\(label)" + (groupIndex < 2 * size ? "行" : "列")
    }
}
