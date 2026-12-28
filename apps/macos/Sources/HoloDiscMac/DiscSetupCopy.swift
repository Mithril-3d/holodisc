import Foundation
import HoloDiscCore

/// Every sentence a person reads about disc setup and disc packs. The words match
/// `setupCopy` in `desktop/src/lib/discSetup.ts`. People read "pack", never "profile".
@MainActor
enum DiscSetupCopy {
    // First launch
    static var welcomeTitle: String { L("Welcome to HoloDisc") }
    static var welcome: String { L("Design a picture, then burn it onto a disc. HoloDisc helps you set up your discs when you burn.") }
    static var startDesigning: String { L("Start designing") }
    static var setUpMyDiscs: String { L("Set up my discs") }

    // The one setup screen
    static func title(_ state: DiscSetupState) -> String {
        switch state {
        case .noDrive: L("Connect your disc burner")
        case .checking: L("Checking the disc…")
        case .empty, .other: L("Put in a blank disc")
        case .blank: L("Burn a test disc")
        case .finished: L("Measure this disc")
        case .list: L("Choose your disc")
        case .problem: L("HoloDisc can't use this disc")
        }
    }
    /// A problem has its own reason instead.
    static func text(_ state: DiscSetupState, _ format: DiscProfile.Format = .cd) -> String {
        switch state {
        case .noDrive: L("HoloDisc finds it on its own.")
        case .checking: L("This takes a few seconds.")
        case .empty: L("Use one from the pack you want to print on.")
        case .blank: L("It shows HoloDisc how this pack is made, so your pictures come out straight. You do this once per pack. {time}", ["time": burnTime(format)])
        case .finished: L("Use a full disc from the pack you want to print on. This takes 2 to 3 minutes and changes nothing on it.")
        case .list: L("HoloDisc can't measure this type of disc yet, so pick yours from the list.")
        case .other: L("Use a CD-R, DVD-R, DVD+R or BD-R. This disc is another type.")
        case .problem: ""
        }
    }
    /// How long the test burn and the measurement take together.
    private static func burnTime(_ format: DiscProfile.Format) -> String {
        switch format {
        case .cd: L("It takes about 10 minutes.")
        case .dvd: L("It takes about 15 minutes.")
        case .bd: L("It takes about 30 minutes.")
        }
    }
    static var burnTest: String { L("Burn test disc") }
    static var measure: String { L("Measure") }
    static var checkAgain: String { L("Check again") }
    static var noSpareDisc: String { L("No spare disc? Choose from the list") }
    static var drive: String { L("Drive") }
    static func updates(_ name: String) -> String { L("This updates “{name}”.", ["name": name]) }

    // Product list
    static var listTitle: String { L("Choose from the list") }
    static var list: String { L("Pick the exact same product. The code near the center hole tells you which one you have.") }
    static var search: String { L("Brand or code") }
    static var discType: String { L("Disc type") }
    static var allTypes: String { L("All") }
    static func type(_ format: DiscProfile.Format) -> String {
        switch format {
        case .cd: "CD"
        case .dvd: "DVD"
        case .bd: "Blu-ray"
        }
    }
    static var sameCode: String { L("same maker's code as your disc") }
    static var noMatch: String { L("No match. Burn a test disc instead.") }

    // Burn and measure
    static var burning: String { L("Burning the test disc") }
    static var measuring: String { L("Measuring the disc") }
    static var keep: String { L("Leave the drive connected. Leave the disc in.") }
    static var stop: String { L("Stop") }
    static var stopping: String { L("Stopping…") }
    static var reloadTitle: String { L("Load the disc again") }
    static var reload: String { L("Open the tray, close it again, then measure. The drive needs to see the finished disc.") }
    static var openTray: String { L("Open tray") }

    // Look
    static var lookTitle: String { L("Look at the disc") }
    static var look: String { L("Tilt the disc under one lamp. Do you see four bright rings?") }
    static var ringsFaint: String { L("No, or very faint") }
    static var ringsSeen: String { L("Yes, four rings") }
    static var faintTitle: String { L("Try another brand") }
    static var faint: String { L("HoloDisc measured this pack, but its discs don't show a clear picture in this drive. Try another brand.") }

    // Ready
    static func ready(_ format: DiscProfile.Format) -> String {
        switch format {
        case .cd: L("Your CDs are ready")
        case .dvd: L("Your DVDs are ready")
        case .bd: L("Your Blu-rays are ready")
        }
    }
    static func saved(_ name: String) -> String { L("HoloDisc saved this pack as “{name}” and uses it when you burn.", ["name": name]) }

    // Problems
    static var problemTitle: String { L("Setup didn't finish") }
    static var cannotMeasure: String { L("This drive couldn't measure the disc. Choose the product from the list.") }
    static var tooSlow: String { L("This drive couldn't read the disc fast enough to measure it. Choose the product from the list.") }
    static var logHint: String { L("Send us the timing log so we can find out why.") }
    static var saveLog: String { L("Save timing log") }
    static var tooShort: String { L("This disc is only partly filled, so HoloDisc can't measure it. Use a full disc from the same pack, or put in a blank one to burn a test disc.") }
    static var burnStopped: String { L("The burn stopped. This disc can't be used again.") }
    static var quitTitle: String { L("HoloDisc is setting up a disc.") }
    static var quit: String { L("Stop disc setup before you quit.") }

    // Shared buttons
    static var back: String { L("Back") }
    static var cancel: String { L("Cancel") }
    static var done: String { L("Done") }

    // Settings
    static var packs: String { L("Disc packs") }
    static var noPacks: String { L("Set up a pack of discs once. HoloDisc remembers it.") }
    static var setUpPack: String { L("Set up a pack") }
    static var importPack: String { L("Import…") }
    static var exportPack: String { L("Export…") }
    static var measuredAndSeen: String { L("Measured and seen") }
    static var measured: String { L("Measured") }
    static var fromList: String { L("From the list") }
    static var name: String { L("Name") }
    static var adjust: String { L("Adjust") }
    static var twist: String { L("Twist") }
    static var twistHelp: String { L("Straight lines still curve? Move Twist a few degrees and burn again.") }
    static var readAhead: String { L("Drive delay") }
    static func readAhead(_ blocks: Int) -> String {
        switch blocks {
        case 0: L("Normal")
        case 1: L("1 block")
        default: L("{count} blocks", ["count": "\(blocks)"])
        }
    }
    static var readAheadHelp: String { L("Is the whole picture swirled around the hub? Choose 1 block and burn again.") }
    static var plainRing: String { L("Prevent disconnects") }
    static var plainRingHelp: String { L("Leaves a thin plain ring in the picture. Some CD drives disconnect without it.") }
    static var innerEdge: String { L("Inner edge (mm)") }
    static var outerEdge: String { L("Outer edge (mm)") }
    static func code(_ code: String) -> String { L("Code {code}", ["code": code]) }
    static func source(_ pack: DiscProfile) -> String {
        guard pack.source == .measured else { return pack.pickedProduct.map { "\(fromList): \($0.name)" } ?? fromList }
        let date = pack.measuredAt.flatMap { try? Date($0, strategy: .iso8601) }
        return "Measured in \(pack.drive ?? "your drive")" + (date.map { " on \($0.formatted(date: .abbreviated, time: .omitted))" } ?? "")
    }
    static var saveChanges: String { L("Save changes") }
    static var measureAgain: String { L("Measure again") }
    static var delete: String { L("Delete") }
    static func deleteTitle(_ name: String) -> String { L("Delete “{name}”?", ["name": name]) }
    static var deleteHelp: String { L("You can't undo this. Export the pack first if you want to keep it.") }

    // Burn sheet
    static var setUpFirst: String { L("Set up this pack first") }
    static var setUpFirstText: String { L("Without it, your picture can come out twisted.") }
    static var setUp: String { L("Set up") }
    static var pack: String { L("Disc pack") }
    static var change: String { L("Change") }
    static var none: String { L("None") }
    static var setUpPackMenu: String { L("Set up a pack…") }
    static var withoutPack: String { L("Without a pack, your picture can come out twisted.") }
    static var otherDisc: String { L("The pack you used last is a different disc. Pick the one that matches.") }
    static var packSetsTrack: String { L("The disc pack sets the track. To change Twist, open Settings → Disc packs → Adjust.") }

    static var parallels: String { L("Parallels Desktop is open. Quit it before you burn. It can take over the drive.") }
}
