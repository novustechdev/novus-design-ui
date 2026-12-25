// Novus design system 1.13.0. Made by tools/catalog.mjs from tokens.css. Do not edit.
import SwiftUI
import UIKit

private func pair(_ light: UInt32, _ dark: UInt32) -> Color {
    func c(_ v: UInt32) -> UIColor { UIColor(red: CGFloat(v >> 16 & 255) / 255, green: CGFloat(v >> 8 & 255) / 255, blue: CGFloat(v & 255) / 255, alpha: 1) }
    return Color(UIColor { $0.userInterfaceStyle == .dark ? c(dark) : c(light) })
}

enum NovusColor {
    static let bg = pair(0xF3F5F9, 0x0A1420)
    static let surface = pair(0xFFFFFF, 0x121F2E)
    static let surfaceRaised = pair(0xFFFFFF, 0x18283A)
    static let bgSubtle = pair(0xF7F9FC, 0x162536)
    static let bgMuted = pair(0xEAEFF5, 0x1C2D40)
    static let text = pair(0x0C1A2B, 0xE8EEF5)
    static let textSecondary = pair(0x44546A, 0xAEBCCC)
    static let textMuted = pair(0x5C6C81, 0x8FA1B5)
    static let textOnAccent = pair(0xFFFFFF, 0xFFFFFF)
    static let border = pair(0xE3E9F0, 0x223447)
    static let borderStrong = pair(0xC6D0DC, 0x35495F)
    static let controlEdge = pair(0x7C8A9D, 0x667C94)
    static let field = pair(0xFFFFFF, 0x0F1B29)
    static let fieldEdge = pair(0x7C8A9D, 0x667C94)
    static let fieldEdgeHover = pair(0x5C6C81, 0x8FA1B5)
    static let fieldSplit = pair(0xE3E9F0, 0x223447)
    static let buttonEdge = pair(0xC6D0DC, 0x35495F)
    static let buttonEdgeHover = pair(0x9AA7B7, 0x667C94)
    static let fieldOff = pair(0xC6D0DC, 0x35495F)
    static let fieldLine = pair(0xD5DDE7, 0x2B3D52)
    static let fieldFilled = pair(0xEAEFF5, 0x1C2D40)
    static let fieldFilledHover = pair(0xDFE5ED, 0x35495F)
    static let chip = pair(0xE5F2FE, 0x16334A)
    static let chipEdge = pair(0x73AADB, 0x4686BB)
    static let chipInk = pair(0x015991, 0xC4E2FE)
    static let chipX = pair(0x0368A7, 0x86BEEF)
    static let chipXHover = pair(0xC4E2FE, 0x264560)
    static let dangerHover = pair(0xA1211A, 0xA8352D)
    static let onSuccess = pair(0xFFFFFF, 0x0A1420)
    static let aiEdge = pair(0x7C70DD, 0x7A72C9)
    static let chart1 = pair(0x0B63B0, 0x2F7FD0)
    static let chart2 = pair(0x0FA08C, 0x1FAE9A)
    static let chart3 = pair(0x86BDED, 0x9CCBF2)
    static let chart4 = pair(0xF3C010, 0xF5C842)
    static let chartOther = pair(0x7C8A9D, 0x5C6C81)
    static let chart1Edge = pair(0x0B63B0, 0x2F7FD0)
    static let chart2Edge = pair(0x0FA08C, 0x1FAE9A)
    static let chart3Edge = pair(0x4A90D0, 0x9CCBF2)
    static let chart4Edge = pair(0xB08600, 0xF5C842)
    static let chartGrid = pair(0xE3E9F0, 0x223447)
    static let chartAxis = pair(0xC6D0DC, 0x35495F)
    static let chartTrack = pair(0xEAEFF5, 0x1C2D40)
    static let chartSeqLo = pair(0xCFE2F7, 0x1A3350)
    static let chartSeqHi = pair(0x0A3563, 0xA3C9EF)
    static let accent = pair(0x0E70B3, 0x1E7ABC)
    static let accentHover = pair(0x00629E, 0x076DAF)
    static let accentActive = pair(0x005389, 0x00629E)
    static let accentSubtle = pair(0xE5F2FE, 0x16334A)
    static let accentText = pair(0x0368A7, 0x86BEEF)
    static let success = pair(0x17935A, 0x2FAE72)
    static let successSubtle = pair(0xE3F4EA, 0x14352A)
    static let successText = pair(0x0B6638, 0x6FD39A)
    static let warning = pair(0xE0A021, 0xE0A021)
    static let warningSubtle = pair(0xFCF0D8, 0x3A2E17)
    static let warningText = pair(0x7A4B05, 0xF0BE5A)
    static let danger = pair(0xC2312A, 0xC9443B)
    static let dangerSubtle = pair(0xFCE9E7, 0x3D2226)
    static let dangerText = pair(0xA1211A, 0xF5A49C)
    static let info = pair(0x0B6BCB, 0x3A8BDA)
    static let infoSubtle = pair(0xE6F0FB, 0x1A3350)
    static let infoText = pair(0x0A4A8F, 0x86BDF7)
    static let aiInk = pair(0x5A4ED0, 0xBDB5F7)
    static let aiWash = pair(0xF3F2FD, 0x1E2142)
    static let aiRing = pair(0xBDB5F7, 0x4B458C)
    static let aiBadgeWash = pair(0xEFEDFD, 0x2A2851)
    static let aiBadgeInk = pair(0x3A3196, 0xBDB5F7)
    static let aiBadgeRing = pair(0x5A4ED0, 0x9A8FEF)
    static let rail = pair(0x0A1E33, 0x0D1A28)
    static let railHover = pair(0x132C47, 0x152638)
    static let railOn = pair(0x1D3A58, 0x1D3550)
    static let railText = pair(0xB7C6D8, 0xAEBCCC)
    static let railHead = pair(0x8298B0, 0x8298B0)
    static let railInk = pair(0xFFFFFF, 0xFFFFFF)
    static let railMark = pair(0x92CAFD, 0x92CAFD)
    static let logo = pair(0x0A549F, 0x86BDF7)
    static let railLogo = pair(0x6DABE6, 0x86BDF7)
    static let coverLight = pair(0x6DABE6, 0x86BDF7)
    static let railAccent = pair(0x6DABE6, 0x86BDF7)
    static let railChart1 = pair(0x4F9BE6, 0x4F9BE6)
    static let railChart2 = pair(0x2DC2AD, 0x2DC2AD)
    static let railChart3 = pair(0xA9D2F5, 0xA9D2F5)
    static let railChart4 = pair(0xF5C842, 0xF5C842)
    static let selection = pair(0xCDE3FA, 0x1F4466)
    static let scrollThumb = pair(0xA3AFBE, 0x4A5F77)
    static let scrollThumbHover = pair(0x7C8A9D, 0x7A8FA7)
}

enum NovusSize {
    static let gapJoin: CGFloat = 4
    static let gapTight: CGFloat = 8
    static let gapPeer: CGFloat = 12
    static let gapField: CGFloat = 24
    static let gapGroup: CGFloat = 48
    static let padList: CGFloat = 8
    static let padCell: CGFloat = 12
    static let padPanel: CGFloat = 16
    static let padSection: CGFloat = 24
    static let padDialog: CGFloat = 32
    static let radiusSm: CGFloat = 6
    static let radiusMd: CGFloat = 10
    static let radiusLg: CGFloat = 14
    static let textXs: CGFloat = 13
    static let textSm: CGFloat = 14
    static let textBase: CGFloat = 16
    static let textMd: CGFloat = 17
    static let textLg: CGFloat = 18
    static let textXl: CGFloat = 22
    static let textXxl: CGFloat = 28
    static let textXxxl: CGFloat = 34
}
