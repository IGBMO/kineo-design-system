import SwiftUI

enum KineoColor {
    static let ink = Color(hex: 0x0B1720)
    static let teal = Color(hex: 0x007A78)
    static let mint = Color(hex: 0x42D6C4)
    static let cyan = Color(hex: 0xBDF2F7)
    static let mist = Color(hex: 0xEAF5FF)
    static let canvas = Color(hex: 0xF7FAFB)
    static let border = Color(hex: 0xCBD7DD)
    static let textSecondary = Color(hex: 0x34454F)
    static let textMuted = Color(hex: 0x647681)
    static let protect = Color(hex: 0xF2C56B)
    static let standard = Color(hex: 0x2A6FD6)
    static let progress = Color(hex: 0x1D7049)
    static let stability = Color(hex: 0x6B5DD3)
    static let critical = Color(hex: 0xC63D4F)
}

enum KineoSpace {
    static let xs: CGFloat = 4
    static let sm: CGFloat = 8
    static let md: CGFloat = 12
    static let lg: CGFloat = 16
    static let xl: CGFloat = 24
    static let xxl: CGFloat = 32
    static let section: CGFloat = 48
}

enum KineoRadius {
    static let small: CGFloat = 8
    static let medium: CGFloat = 16
    static let large: CGFloat = 24
}

extension Color {
    init(hex: UInt, alpha: Double = 1) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255,
            opacity: alpha
        )
    }
}
