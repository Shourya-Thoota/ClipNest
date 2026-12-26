import SwiftUI
import AppKit

// MARK: - Drawn icons (no SF Symbols, so macOS 10.15 works)

enum AppIcons {
    enum Name {
        case clipboard, gear, copy, trash, person, check, back, warning, power
    }

    /// Draws a stroke icon in a 24-unit grid, scaled to `size` points.
    static func image(_ name: Name, size: CGFloat = 18, color: NSColor = .labelColor) -> NSImage {
        let image = NSImage(size: NSSize(width: size, height: size), flipped: false) { rect in
            guard let context = NSGraphicsContext.current?.cgContext else { return false }
            let unit = rect.width / 24
            context.saveGState()
            context.translateBy(x: rect.minX, y: rect.minY)
            context.translateBy(x: 0, y: rect.height)
            context.scaleBy(x: unit, y: -unit)
            context.setStrokeColor(color.cgColor)
            context.setFillColor(color.cgColor)
            context.setLineCap(.round)
            context.setLineJoin(.round)
            let lineWidth: CGFloat = max(1.45, 24 * 1.5 / size)

            func stroke(_ path: CGPath, width: CGFloat? = nil) {
                context.addPath(path)
                context.setLineWidth(width ?? lineWidth)
                context.strokePath()
            }
            func fill(_ path: CGPath) {
                context.addPath(path)
                context.fillPath()
            }
            func rounded(_ x: CGFloat, _ y: CGFloat, _ width: CGFloat, _ height: CGFloat, _ radius: CGFloat) -> CGPath {
                CGPath(
                    roundedRect: CGRect(x: x, y: y, width: width, height: height),
                    cornerWidth: radius,
                    cornerHeight: radius,
                    transform: nil
                )
            }
            func circle(_ cx: CGFloat, _ cy: CGFloat, _ radius: CGFloat) -> CGPath {
                CGPath(
                    ellipseIn: CGRect(x: cx - radius, y: cy - radius, width: radius * 2, height: radius * 2),
                    transform: nil
                )
            }
            func line(_ x1: CGFloat, _ y1: CGFloat, _ x2: CGFloat, _ y2: CGFloat) -> CGPath {
                let path = CGMutablePath()
                path.move(to: CGPoint(x: x1, y: y1))
                path.addLine(to: CGPoint(x: x2, y: y2))
                return path
            }

            switch name {
            case .clipboard:
                stroke(rounded(5, 4.5, 14, 16.5, 2.2))
                let clip = CGMutablePath()
                clip.move(to: CGPoint(x: 9, y: 4.5))
                clip.addLine(to: CGPoint(x: 9, y: 3.2))
                clip.addQuadCurve(to: CGPoint(x: 10.2, y: 2), control: CGPoint(x: 9, y: 2))
                clip.addLine(to: CGPoint(x: 13.8, y: 2))
                clip.addQuadCurve(to: CGPoint(x: 15, y: 3.2), control: CGPoint(x: 15, y: 2))
                clip.addLine(to: CGPoint(x: 15, y: 4.5))
                stroke(clip)
                stroke(line(9, 10, 15, 10))
                stroke(line(9, 14, 13, 14))

            case .gear:
                for index in 0..<8 {
                    context.saveGState()
                    context.translateBy(x: 12, y: 12)
                    context.rotate(by: CGFloat(index) * .pi / 4)
                    fill(rounded(-1.6, -9.7, 3.2, 4.4, 1.3))
                    context.restoreGState()
                }
                stroke(circle(12, 12, 6.6), width: lineWidth * 1.05)
                stroke(circle(12, 12, 2.6))

            case .copy:
                stroke(rounded(4, 3, 12, 13.5, 2.2))
                stroke(rounded(8, 8, 12, 13, 2.2))

            case .trash:
                stroke(line(4.5, 7, 19.5, 7))
                let handle = CGMutablePath()
                handle.move(to: CGPoint(x: 9, y: 7))
                handle.addLine(to: CGPoint(x: 9, y: 5.4))
                handle.addQuadCurve(to: CGPoint(x: 10.4, y: 4), control: CGPoint(x: 9, y: 4))
                handle.addLine(to: CGPoint(x: 13.6, y: 4))
                handle.addQuadCurve(to: CGPoint(x: 15, y: 5.4), control: CGPoint(x: 15, y: 4))
                handle.addLine(to: CGPoint(x: 15, y: 7))
                stroke(handle)
                let body = CGMutablePath()
                body.move(to: CGPoint(x: 6.5, y: 7))
                body.addLine(to: CGPoint(x: 7.4, y: 19))
                body.addQuadCurve(to: CGPoint(x: 8.6, y: 21), control: CGPoint(x: 7.5, y: 21))
                body.addLine(to: CGPoint(x: 15.4, y: 21))
                body.addQuadCurve(to: CGPoint(x: 16.6, y: 19), control: CGPoint(x: 16.5, y: 21))
                body.addLine(to: CGPoint(x: 17.5, y: 7))
                stroke(body)
                stroke(line(10, 11, 10, 17))
                stroke(line(14, 11, 14, 17))

            case .person:
                stroke(circle(12, 8, 3.7))
                let shoulders = CGMutablePath()
                shoulders.move(to: CGPoint(x: 4.8, y: 20.5))
                shoulders.addCurve(
                    to: CGPoint(x: 8.6, y: 14.4),
                    control1: CGPoint(x: 4.8, y: 16.9),
                    control2: CGPoint(x: 6.2, y: 14.9)
                )
                shoulders.addQuadCurve(to: CGPoint(x: 15.4, y: 14.4), control: CGPoint(x: 12, y: 13.6))
                shoulders.addCurve(
                    to: CGPoint(x: 19.2, y: 20.5),
                    control1: CGPoint(x: 17.8, y: 14.9),
                    control2: CGPoint(x: 19.2, y: 16.9)
                )
                stroke(shoulders)

            case .check:
                let path = CGMutablePath()
                path.move(to: CGPoint(x: 5, y: 12.5))
                path.addLine(to: CGPoint(x: 10, y: 17.5))
                path.addLine(to: CGPoint(x: 19, y: 7))
                stroke(path)

            case .back:
                let path = CGMutablePath()
                path.move(to: CGPoint(x: 14.5, y: 5))
                path.addLine(to: CGPoint(x: 7.5, y: 12))
                path.addLine(to: CGPoint(x: 14.5, y: 19))
                stroke(path)

            case .warning:
                stroke(circle(12, 12, 8.5))
                stroke(line(12, 7.5, 12, 13))
                fill(circle(12, 16.6, 1.15))

            case .power:
                let ring = CGMutablePath()
                ring.addArc(
                    center: CGPoint(x: 12, y: 12),
                    radius: 7.6,
                    startAngle: -CGFloat(60) * .pi / 180,
                    endAngle: CGFloat(240) * .pi / 180,
                    clockwise: false
                )
                stroke(ring)
                stroke(line(12, 3, 12, 11))
            }

            context.restoreGState()
            return true
        }
        return image
    }

    /// Menu-bar icon; a template image so macOS tints it for light and dark menu bars.
    static func menuBarIcon() -> NSImage {
        let image = image(.clipboard, size: 18, color: .black)
        image.isTemplate = true
        return image
    }
}

// MARK: - Small shared helpers

enum TimeText {
    static func relative(_ date: Date) -> String {
        let seconds = max(0, Int(Date().timeIntervalSince(date)))
        if seconds < 45 { return "just now" }
        if seconds < 3600 { return "\(max(1, seconds / 60)) min ago" }
        if seconds < 86400 { return "\(seconds / 3600) h ago" }
        return DateFormatter.localizedString(from: date, dateStyle: .medium, timeStyle: .none)
    }
}

// MARK: - Root view

struct ContentView: View {
    @ObservedObject var history: History
    let delegate: AppDelegate
    @State private var panel: Panel = .shelf

    enum Panel {
        case shelf, settings, account
    }

    private var filtered: [Clip] {
        if history.query.isEmpty { return history.clips }
        return history.clips.filter {
            ($0.image == nil ? $0.text : "Image").localizedCaseInsensitiveContains(history.query)
        }
    }

    var body: some View {
        VStack(spacing: 0) {
            header
            Divider()
            if panel == .shelf {
                shelf
            } else if panel == .settings {
                SettingsView(
                    history: history,
                    delegate: delegate,
                    close: { panel = .shelf },
                    openAccount: { panel = .account }
                )
            } else {
                AccountView(history: history, close: { panel = .shelf })
            }
        }
        .frame(width: 380, height: 500)
        .alert(isPresented: $history.showClear) {
            Alert(
                title: Text("Clear clipboard history?"),
                message: Text(history.clearMessage),
                primaryButton: .destructive(Text("Clear History")) { history.clear() },
                secondaryButton: .cancel(Text("Cancel"))
            )
        }
    }

    private var header: some View {
        HStack(spacing: 8) {
            Image(nsImage: NSApp.applicationIconImage)
                .resizable()
                .frame(width: 22, height: 22)
            Text("Clipboard Shelf")
                .font(.system(size: 13, weight: .semibold))
                .lineLimit(1)
            Spacer(minLength: 4)
            if history.isSigningOut {
                Text("Signing out…")
                    .font(.system(size: 10))
                    .foregroundColor(.secondary)
            } else if history.isSyncing {
                Text("Syncing…")
                    .font(.system(size: 10))
                    .foregroundColor(.secondary)
            }
            HeaderButton(
                image: AppIcons.image(.person, size: 18),
                label: history.isSignedIn ? "Account and sync" : "Sign in with VibhavGPT",
                active: panel == .account
            ) {
                panel = panel == .account ? .shelf : .account
            }
            HeaderButton(
                image: AppIcons.image(.gear, size: 17),
                label: "Settings",
                active: panel == .settings
            ) {
                panel = panel == .settings ? .shelf : .settings
            }
        }
        .padding(.horizontal, 12)
        .padding(.vertical, 9)
    }

    private var shelf: some View {
        VStack(spacing: 0) {
            TextField("Search clipboard history", text: $history.query)
                .textFieldStyle(RoundedBorderTextFieldStyle())
                .font(.system(size: 12))
                .padding(.horizontal, 14)
                .padding(.vertical, 10)
            Divider()
            if filtered.isEmpty {
                emptyState
            } else {
                ScrollView(.vertical, showsIndicators: true) {
                    VStack(spacing: 0) {
                        ForEach(filtered) { clip in
                            ClipRow(history: history, clip: clip, paste: { delegate.paste(clip) })
                            Divider().padding(.leading, 14)
                        }
                    }
                }
                .frame(maxWidth: .infinity, maxHeight: .infinity)
            }
            Divider()
            footer
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var emptyState: some View {
        VStack(spacing: 0) {
            Spacer(minLength: 0)
            VStack(spacing: 8) {
                Image(nsImage: AppIcons.image(.clipboard, size: 36, color: .tertiaryLabelColor))
                Text(history.query.isEmpty ? "Your clipboard is empty" : "No matching items")
                    .font(.system(size: 13, weight: .medium))
                    .foregroundColor(.secondary)
                if history.query.isEmpty {
                    Text(history.isSignedIn
                         ? "Copy something here or on another signed-in Mac to see it here."
                         : "Copy some text or an image to see it here.")
                        .font(.system(size: 11))
                        .foregroundColor(.secondary)
                        .multilineTextAlignment(.center)
                        .fixedSize(horizontal: false, vertical: true)
                        .padding(.horizontal, 30)
                }
            }
            Spacer(minLength: 0)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
    }

    private var footerLead: String {
        if history.isSigningOut {
            return history.isSyncing ? "Finishing sync before sign-out…" : "Signing out…"
        }
        if history.isSignedIn {
            if history.isSyncing { return "Syncing history…" }
            if let error = history.signOutError, !error.isEmpty { return "Sign-out did not finish" }
            if let error = history.syncError, !error.isEmpty { return "Sync needs attention" }
            return "Synced with VibhavGPT"
        }
        if let error = history.syncError, !error.isEmpty { return "Account needs attention" }
        return "Click an item to paste"
    }

    private var footer: some View {
        HStack(spacing: 6) {
            Text(footerLead)
                .font(.system(size: 11))
                .foregroundColor(.secondary)
                .lineLimit(1)
            Spacer(minLength: 4)
            Text("\(history.clips.count) / \(history.limit)")
                .font(.system(size: 11))
                .foregroundColor(.secondary)
        }
        .padding(.horizontal, 14)
        .padding(.vertical, 9)
    }
}

// MARK: - Header button

struct HeaderButton: View {
    let image: NSImage
    let label: String
    let active: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Image(nsImage: image)
                .frame(width: 28, height: 28)
                .background(active ? Color.accentColor.opacity(0.2) : Color.clear)
                .clipShape(RoundedRectangle(cornerRadius: 6))
                .contentShape(Rectangle())
        }
        .buttonStyle(PlainButtonStyle())
        .accessibility(label: Text(label))
    }
}

// MARK: - Clip row

struct ClipRow: View {
    @ObservedObject var history: History
    let clip: Clip
    let paste: () -> Void

    private var accessibilityText: String {
        if clip.image != nil { return "Paste image" }
        return "Paste " + clip.text.replacingOccurrences(of: "\n", with: " ")
    }

    var body: some View {
        HStack(alignment: .center, spacing: 6) {
            Button(action: paste) {
                VStack(alignment: .leading, spacing: 4) {
                    if let data = clip.image, let image = NSImage(data: data) {
                        HStack(spacing: 8) {
                            Image(nsImage: image)
                                .resizable()
                                .aspectRatio(contentMode: .fit)
                                .frame(width: 54, height: 40)
                                .clipShape(RoundedRectangle(cornerRadius: 4))
                            Text("Image")
                                .font(.system(size: 12))
                                .foregroundColor(.secondary)
                        }
                    } else {
                        Text(clip.text.replacingOccurrences(of: "\n", with: " "))
                            .font(.system(size: 12))
                            .lineLimit(2)
                            .multilineTextAlignment(.leading)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                    Text(TimeText.relative(clip.date))
                        .font(.system(size: 10))
                        .foregroundColor(.secondary)
                }
                .contentShape(Rectangle())
                .frame(maxWidth: .infinity, alignment: .leading)
            }
            .buttonStyle(PlainButtonStyle())
            .accessibility(label: Text(accessibilityText))

            Button(action: { history.copy(clip) }) {
                Image(nsImage: AppIcons.image(.copy, size: 16, color: .secondaryLabelColor))
                    .frame(width: 28, height: 28)
                    .contentShape(Rectangle())
            }
            .buttonStyle(PlainButtonStyle())
            .accessibility(label: Text("Copy only"))

            Button(action: { history.remove(clip) }) {
                Image(nsImage: AppIcons.image(.trash, size: 16, color: .secondaryLabelColor))
                    .frame(width: 28, height: 28)
                    .contentShape(Rectangle())
            }
            .buttonStyle(PlainButtonStyle())
            .accessibility(label: Text("Delete from history"))
        }
        .padding(.leading, 14)
        .padding(.trailing, 10)
        .padding(.vertical, 9)
    }
}

// MARK: - Panel building blocks

struct BackButton: View {
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 3) {
                Image(nsImage: AppIcons.image(.back, size: 12, color: .secondaryLabelColor))
                Text("History")
                    .font(.system(size: 12))
                    .foregroundColor(.secondary)
            }
            .padding(.vertical, 5)
            .padding(.horizontal, 6)
            .contentShape(Rectangle())
        }
        .buttonStyle(PlainButtonStyle())
        .accessibility(label: Text("Back to history"))
    }
}

struct PanelButton: View {
    enum Role {
        case normal, primary
    }

    let title: String
    var role: Role = .normal
    var disabled = false
    let action: () -> Void

    private var borderColor: Color {
        switch role {
        case .primary: return Color.accentColor
        case .normal: return Color.secondary.opacity(0.35)
        }
    }

    private var fillColor: Color {
        if role == .primary { return Color.accentColor.opacity(0.14) }
        return Color.primary.opacity(0.05)
    }

    var body: some View {
        Button(action: action) {
            Text(title)
                .font(.system(size: 13, weight: role == .primary ? .semibold : .regular))
                .lineLimit(1)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 8)
                .padding(.horizontal, 10)
                .background(fillColor)
                .foregroundColor(.primary)
                .clipShape(RoundedRectangle(cornerRadius: 7))
                .overlay(RoundedRectangle(cornerRadius: 7).stroke(borderColor, lineWidth: 1))
                .contentShape(Rectangle())
        }
        .buttonStyle(PlainButtonStyle())
        .disabled(disabled)
        .opacity(disabled ? 0.45 : 1)
    }
}

struct Notice: View {
    let text: String

    var body: some View {
        HStack(alignment: .top, spacing: 6) {
            Image(nsImage: AppIcons.image(.warning, size: 14, color: .systemOrange))
            Text(text)
                .font(.system(size: 11))
                .foregroundColor(.primary)
                .fixedSize(horizontal: false, vertical: true)
        }
        .padding(8)
        .frame(maxWidth: .infinity, alignment: .leading)
        .background(Color.primary.opacity(0.05))
        .clipShape(RoundedRectangle(cornerRadius: 6))
    }
}

struct MenuRow: View {
    let icon: AppIcons.Name
    let title: String
    var subtitle: String? = nil
    var destructive: Bool = false
    var disabled: Bool = false
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 10) {
                Image(nsImage: AppIcons.image(icon, size: 16, color: destructive ? .systemRed : .labelColor))
                VStack(alignment: .leading, spacing: 1) {
                    Text(title)
                        .font(.system(size: 13))
                        .foregroundColor(destructive ? Color.red : Color.primary)
                        .lineLimit(1)
                    if let subtitle = subtitle, !subtitle.isEmpty {
                        Text(subtitle)
                            .font(.system(size: 11))
                            .foregroundColor(.secondary)
                            .lineLimit(2)
                    }
                }
                Spacer(minLength: 4)
            }
            .padding(.vertical, 9)
            .contentShape(Rectangle())
        }
        .buttonStyle(PlainButtonStyle())
        .disabled(disabled)
        .opacity(disabled ? 0.45 : 1)
    }
}

struct Avatar: View {
    let name: String

    private var initial: String {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        return String(trimmed.prefix(1)).uppercased()
    }

    var body: some View {
        ZStack {
            Circle()
                .fill(Color.accentColor.opacity(0.18))
            Text(initial.isEmpty ? "?" : initial)
                .font(.system(size: 15, weight: .semibold))
                .foregroundColor(.primary)
        }
        .frame(width: 34, height: 34)
        .overlay(Circle().stroke(Color.accentColor.opacity(0.55), lineWidth: 1))
    }
}

// MARK: - Settings panel

struct SettingsView: View {
    @ObservedObject var history: History
    let delegate: AppDelegate
    let close: () -> Void
    let openAccount: () -> Void

    private var accountSubtitle: String {
        if history.isSigningIn { return "Waiting for VibhavGPT…" }
        if let account = history.account { return account.info.email }
        return "Optional: keep history across your Macs"
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text("Settings")
                    .font(.system(size: 15, weight: .semibold))
                Spacer()
                BackButton(action: close)
            }
            .padding(.horizontal, 14)
            .padding(.top, 12)
            .padding(.bottom, 8)

            ScrollView(.vertical, showsIndicators: false) {
                VStack(alignment: .leading, spacing: 14) {
                    VStack(alignment: .leading, spacing: 8) {
                        Text("History limit")
                            .font(.system(size: 12, weight: .medium))
                        Text("Newer clips stay on this Mac. With an account, raising the limit also restores older clips from your synced history.")
                            .font(.system(size: 11))
                            .foregroundColor(.secondary)
                            .fixedSize(horizontal: false, vertical: true)
                        VStack(spacing: 6) {
                            HStack(spacing: 6) {
                                limitButton(10)
                                limitButton(25)
                                limitButton(50)
                            }
                            HStack(spacing: 6) {
                                limitButton(100)
                                limitButton(250)
                                limitButton(500)
                            }
                        }
                    }

                    Divider()

                    VStack(spacing: 0) {
                        MenuRow(
                            icon: .person,
                            title: history.isSignedIn ? "Account & Sync" : "Sign in with VibhavGPT",
                            subtitle: accountSubtitle,
                            action: openAccount
                        )
                        Divider()
                        MenuRow(icon: .gear, title: "Accessibility Settings…") {
                            delegate.requestAccessibility()
                        }
                        Divider()
                        MenuRow(
                            icon: .trash,
                            title: "Clear History…",
                            destructive: true,
                            disabled: history.clips.isEmpty
                        ) {
                            history.showClear = true
                        }
                        Divider()
                        MenuRow(icon: .power, title: "Quit Clipboard Shelf") {
                            NSApp.terminate(nil)
                        }
                    }
                }
                .padding(.horizontal, 14)
                .padding(.bottom, 14)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }

    private func limitButton(_ value: Int) -> some View {
        let selected = history.limit == value
        return Button(action: { history.limit = value }) {
            Text("\(value) items")
                .font(.system(size: 12, weight: selected ? .semibold : .regular))
                .lineLimit(1)
                .frame(maxWidth: .infinity)
                .padding(.vertical, 7)
                .background(Color.primary.opacity(selected ? 0.1 : 0.03))
                .foregroundColor(.primary)
                .clipShape(RoundedRectangle(cornerRadius: 6))
                .overlay(
                    RoundedRectangle(cornerRadius: 6)
                        .stroke(selected ? Color.accentColor : Color.secondary.opacity(0.3), lineWidth: selected ? 2 : 1)
                )
                .contentShape(Rectangle())
        }
        .buttonStyle(PlainButtonStyle())
        .accessibility(label: Text("History limit \(value) items"))
    }
}

// MARK: - Account panel

struct AccountView: View {
    @ObservedObject var history: History
    let close: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                Text("Account & Sync")
                    .font(.system(size: 15, weight: .semibold))
                Spacer()
                BackButton(action: close)
            }
            .padding(.horizontal, 14)
            .padding(.top, 12)
            .padding(.bottom, 8)

            ScrollView(.vertical, showsIndicators: false) {
                VStack(alignment: .leading, spacing: 14) {
                    if history.isSigningIn {
                        signingIn
                    } else if let account = history.account {
                        signedIn(account)
                    } else {
                        signedOut
                    }
                    Divider()
                    Text("An account only keeps your clipboard history: older items, and the same history on your other Macs. ClipNest works fully without one.")
                        .font(.system(size: 11))
                        .foregroundColor(.secondary)
                        .fixedSize(horizontal: false, vertical: true)
                }
                .padding(.horizontal, 14)
                .padding(.bottom, 14)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
    }

    private var signedOut: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Keep your history, across your Macs")
                .font(.system(size: 14, weight: .semibold))
                .fixedSize(horizontal: false, vertical: true)
            Text("Sign in with VibhavGPT to keep previous clips and pick up where you left off on another Mac. Until you sign in, history stays on this Mac only.")
                .font(.system(size: 12))
                .foregroundColor(.secondary)
                .fixedSize(horizontal: false, vertical: true)
            if let error = history.syncError, !error.isEmpty {
                Notice(text: error)
            }
            if let error = history.signInError, !error.isEmpty {
                Notice(text: error)
            }
            PanelButton(title: "Sign in with VibhavGPT", role: .primary) {
                history.startSignIn()
            }
            Text("VibhavGPT's consent page names the Shuttle app. That is expected: ClipNest uses the same VibhavGPT account.")
                .font(.system(size: 10))
                .foregroundColor(.secondary)
                .fixedSize(horizontal: false, vertical: true)
        }
    }

    private var signingIn: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text("Finish in your browser")
                .font(.system(size: 14, weight: .semibold))
            Text("A VibhavGPT page should be open in your browser. Sign in and approve access; this panel updates by itself.")
                .font(.system(size: 12))
                .foregroundColor(.secondary)
                .fixedSize(horizontal: false, vertical: true)
            HStack(spacing: 6) {
                Image(nsImage: AppIcons.image(.person, size: 14, color: .secondaryLabelColor))
                Text(history.signInMessage.isEmpty ? "Waiting for VibhavGPT…" : history.signInMessage)
                    .font(.system(size: 11))
                    .foregroundColor(.secondary)
                    .fixedSize(horizontal: false, vertical: true)
            }
            if let error = history.signInError, !error.isEmpty {
                Notice(text: error)
            }
            PanelButton(title: "Cancel") {
                history.cancelSignIn()
            }
        }
    }

    private var statusIcon: AppIcons.Name {
        if let error = history.signOutError, !error.isEmpty { return .warning }
        if let error = history.syncError, !error.isEmpty { return .warning }
        return .check
    }

    private var statusColor: NSColor {
        if let error = history.signOutError, !error.isEmpty { return .systemOrange }
        if let error = history.syncError, !error.isEmpty { return .systemOrange }
        return .systemGreen
    }

    private var statusText: String {
        if history.isSigningOut {
            return history.isSyncing ? "Finishing pending sync before signing out…" : "Signing out…"
        }
        if history.isSyncing { return "Syncing history…" }
        if let error = history.signOutError, !error.isEmpty { return "Sign-out did not finish" }
        if let error = history.syncError, !error.isEmpty { return "Sync needs attention" }
        if let last = history.lastSync { return "Last synced \(TimeText.relative(last))" }
        return "Signed in. Syncing your history…"
    }

    private func signedIn(_ account: AccountInfo) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 10) {
                Avatar(name: account.info.name.isEmpty ? account.info.email : account.info.name)
                VStack(alignment: .leading, spacing: 2) {
                    Text(account.info.name.isEmpty ? "Signed in" : account.info.name)
                        .font(.system(size: 13, weight: .semibold))
                        .lineLimit(1)
                    Text(account.info.email)
                        .font(.system(size: 11))
                        .foregroundColor(.secondary)
                        .lineLimit(1)
                }
                Spacer(minLength: 0)
            }
            HStack(alignment: .top, spacing: 6) {
                Image(nsImage: AppIcons.image(statusIcon, size: 15, color: statusColor))
                Text(statusText)
                    .font(.system(size: 12))
                    .foregroundColor(.secondary)
                    .lineLimit(2)
                    .fixedSize(horizontal: false, vertical: true)
            }
            if let error = history.signOutError, !error.isEmpty {
                Notice(text: error)
            }
            if let error = history.syncError, !error.isEmpty {
                Notice(text: error)
            }
            HStack(spacing: 8) {
                PanelButton(
                    title: history.isSyncing ? "Syncing…" : "Sync now",
                    role: .primary,
                    disabled: history.isSyncing || history.isSigningOut
                ) {
                    history.syncNow()
                }
                PanelButton(
                    title: history.isSigningOut ? "Signing out…" : "Sign out",
                    disabled: history.isSigningOut
                ) {
                    history.signOut()
                }
            }
            Text("Sign-in expires after 30 days without use. Your synced history stays in your account.")
                .font(.system(size: 10))
                .foregroundColor(.secondary)
                .fixedSize(horizontal: false, vertical: true)
        }
    }
}
