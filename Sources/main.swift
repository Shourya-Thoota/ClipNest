import AppKit
import SwiftUI
import ApplicationServices
import Carbon.HIToolbox

final class AppDelegate: NSObject, NSApplicationDelegate {
    let history = History()
    var status: NSStatusItem!
    let popover = NSPopover()
    var previousApp: NSRunningApplication?
    var observer: NSObjectProtocol?
    var hotKey: EventHotKeyRef?
    var hotKeyHandler: EventHandlerRef?

    func applicationDidFinishLaunching(_ notification: Notification) {
        NSApp.setActivationPolicy(.accessory)
        previousApp = NSWorkspace.shared.frontmostApplication
        observer = NSWorkspace.shared.notificationCenter.addObserver(
            forName: NSWorkspace.didActivateApplicationNotification,
            object: nil,
            queue: .main
        ) { [weak self] note in
            guard let app = note.userInfo?[NSWorkspace.applicationUserInfoKey] as? NSRunningApplication,
                  app.processIdentifier != ProcessInfo.processInfo.processIdentifier else { return }
            self?.previousApp = app
        }
        status = NSStatusBar.system.statusItem(withLength: NSStatusItem.variableLength)
        status.button?.image = AppIcons.menuBarIcon()
        status.button?.toolTip = "Clipboard Shelf"
        status.button?.target = self
        status.button?.action = #selector(toggle)
        popover.behavior = .transient
        popover.contentSize = NSSize(width: 380, height: 500)
        popover.contentViewController = NSHostingController(rootView: ContentView(history: history, delegate: self))
        registerShortcut()
        history.startBackgroundWork()
    }

    func registerShortcut() {
        var eventType = EventTypeSpec(eventClass: OSType(kEventClassKeyboard), eventKind: UInt32(kEventHotKeyPressed))
        let context = Unmanaged.passUnretained(self).toOpaque()
        let handlerStatus = InstallEventHandler(GetApplicationEventTarget(), { _, _, context in
            guard let context = context else { return OSStatus(eventNotHandledErr) }
            let delegate = Unmanaged<AppDelegate>.fromOpaque(context).takeUnretainedValue()
            DispatchQueue.main.async { delegate.toggle() }
            return noErr
        }, 1, &eventType, context, &hotKeyHandler)
        guard handlerStatus == noErr else {
            alert("Shortcut unavailable", "Option-V could not be registered. You can still open Clipboard Shelf from the menu bar.")
            return
        }
        let identifier = EventHotKeyID(signature: OSType(0x43534846), id: 1)
        let result = RegisterEventHotKey(
            UInt32(kVK_ANSI_V),
            UInt32(optionKey),
            identifier,
            GetApplicationEventTarget(),
            0,
            &hotKey
        )
        if result != noErr {
            alert("Shortcut unavailable", "Option-V may already be in use by another app. You can still open Clipboard Shelf from the menu bar.")
        }
    }

    func applicationWillTerminate(_ notification: Notification) {
        if let hotKey = hotKey { UnregisterEventHotKey(hotKey) }
        if let hotKeyHandler = hotKeyHandler { RemoveEventHandler(hotKeyHandler) }
        if let observer = observer { NSWorkspace.shared.notificationCenter.removeObserver(observer) }
    }

    @objc func toggle() {
        if popover.isShown {
            popover.performClose(nil)
        } else if let button = status.button {
            if let app = NSWorkspace.shared.frontmostApplication,
               app.processIdentifier != ProcessInfo.processInfo.processIdentifier {
                previousApp = app
            }
            popover.show(relativeTo: button.bounds, of: button, preferredEdge: .minY)
            popover.contentViewController?.view.window?.makeKey()
            if history.isSignedIn && !history.isSigningIn {
                history.syncNow()
            }
        }
    }

    func paste(_ clip: Clip) {
        guard AXIsProcessTrusted() else { requestAccessibility(); return }
        guard let app = previousApp, !app.isTerminated else {
            alert("No previous app found", "Open a text field in another app, then choose an item again.")
            return
        }
        history.copy(clip)
        popover.performClose(nil)
        app.activate(options: [])
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.35) {
            guard NSWorkspace.shared.frontmostApplication?.processIdentifier == app.processIdentifier else {
                self.alert("Couldn’t return to the app", "Select the text field and use Copy instead, then press Command-V.")
                return
            }
            guard let source = CGEventSource(stateID: .hidSystemState),
                  let down = CGEvent(keyboardEventSource: source, virtualKey: CGKeyCode(kVK_ANSI_V), keyDown: true),
                  let up = CGEvent(keyboardEventSource: source, virtualKey: CGKeyCode(kVK_ANSI_V), keyDown: false) else {
                self.alert("Couldn’t paste", "The item is copied. Press Command-V in your text field.")
                return
            }
            down.flags = .maskCommand
            up.flags = .maskCommand
            down.post(tap: .cghidEventTap)
            up.post(tap: .cghidEventTap)
        }
    }

    func requestAccessibility() {
        let options = [kAXTrustedCheckOptionPrompt.takeUnretainedValue() as String: true] as CFDictionary
        _ = AXIsProcessTrustedWithOptions(options)
        alert(
            "Allow Accessibility to paste",
            "In System Settings (or System Preferences on older macOS), allow Clipboard Shelf under Privacy & Security (or Security & Privacy) → Accessibility. Then return to your text field and try again. Copy works without this permission."
        )
    }

    func alert(_ title: String, _ message: String) {
        let a = NSAlert()
        a.messageText = title
        a.informativeText = message
        a.runModal()
    }
}

if CommandLine.arguments.contains("--self-test") {
    let folder = FileManager.default.temporaryDirectory
        .appendingPathComponent("clipboard-shelf-test-\(UUID().uuidString)", isDirectory: true)
    let url = folder.appendingPathComponent("history.json")
    let h = History(file: url, monitor: false)
    h.limit = 10
    h.add("alpha"); h.add("beta"); h.add("alpha")
    precondition(h.clips.map(\.text) == ["alpha", "beta"], "Deduplication/order failed")
    for i in 0..<15 { h.add("item \(i)") }
    precondition(h.clips.count == 10, "History limit failed")
    let restored = History(file: url, monitor: false)
    precondition(restored.clips == h.clips, "Persistence failed")
    restored.remove(restored.clips[0]); precondition(restored.clips.count == 9, "Delete failed")
    let sample = Data([1, 2, 3])
    restored.addImage(sample); restored.addImage(sample)
    precondition(restored.clips.filter { $0.image == sample }.count == 1, "Image deduplication failed")
    let withImage = History(file: url, monitor: false)
    precondition(withImage.clips.first?.image == sample, "Image persistence failed")
    restored.clear(); precondition(restored.clips.isEmpty, "Clear failed")

    // Sync merge: incoming wins, tombstones and the clear cutoff drop clips, the limit keeps the newest.
    let cutoffMs: Int64 = 80_000
    let old = Clip(id: UUID(), text: "old", date: Date(timeIntervalSince1970: 50), image: nil)
    let gone = Clip(id: UUID(), text: "gone", date: Date(timeIntervalSince1970: 300), image: nil)
    let kept = Clip(id: UUID(), text: "kept", date: Date(timeIntervalSince1970: 200), image: nil)
    let newer = Clip(id: UUID(), text: "newer", date: Date(timeIntervalSince1970: 100), image: nil)
    let updated = Clip(id: kept.id, text: "kept-updated", date: Date(timeIntervalSince1970: 150), image: nil)
    let top = Clip(id: UUID(), text: "top", date: Date(timeIntervalSince1970: 400), image: nil)
    let merged = History.mergedClips(
        local: [old, gone, kept, newer],
        incoming: [updated, top],
        removedIDs: [gone.id],
        cutoffMs: cutoffMs,
        limit: 2
    )
    precondition(merged.map(\.text) == ["top", "kept-updated"], "Sync merge failed")
    let mergedNoLimit = History.mergedClips(
        local: [old, newer],
        incoming: [top],
        removedIDs: [],
        cutoffMs: cutoffMs,
        limit: 50
    )
    precondition(mergedNoLimit.map(\.text) == ["top", "newer"], "Clear cutoff failed")
    let dropped = History.mergedClips(
        local: [kept],
        incoming: [updated],
        removedIDs: [kept.id],
        cutoffMs: 0,
        limit: 50
    )
    precondition(dropped.isEmpty, "Tombstone merge failed")

    try? FileManager.default.removeItem(at: folder)
    UserDefaults.standard.removeObject(forKey: "limit")
    print("PASS: sync merge, tombstones, clear cutoff, and limit")
    print("PASS: deduplication, ordering, bounds, persistence, deletion, clear, image deduplication and persistence")
} else {
    let app = NSApplication.shared
    let delegate = AppDelegate()
    app.delegate = delegate
    app.run()
}
