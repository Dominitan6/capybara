// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "DundunGame",
    defaultLocalization: "zh-Hans",
    platforms: [
        .iOS(.v17),
        .macOS(.v14)
    ],
    products: [
        .library(
            name: "DundunCore",
            targets: ["DundunCore"]
        )
    ],
    targets: [
        .target(
            name: "DundunCore",
            path: "Sources/DundunCore"
        ),
        .testTarget(
            name: "DundunCoreTests",
            dependencies: ["DundunCore"],
            path: "Tests/DundunCoreTests"
        )
    ]
)
