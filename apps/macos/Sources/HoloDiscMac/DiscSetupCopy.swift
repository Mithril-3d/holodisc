import Foundation
import HoloDiscCore

/// Every sentence a person reads about disc setup and disc packs. The words match
/// `setupCopy` in `desktop/src/lib/discSetup.ts`. People read "pack", never "profile".
enum DiscSetupCopy {
    // First launch
    static var welcomeTitle: String { StudioLanguage.text("Welcome to HoloDisc") }
    static var welcome: String { StudioLanguage.text("Design a picture, then burn it onto a disc. HoloDisc helps you set up your discs when you burn.") }
    static var startDesigning: String { StudioLanguage.text("Start designing") }
    static var setUpMyDiscs: String { StudioLanguage.text("Set up my discs") }

    // The one setup screen
    static func title(_ state: DiscSetupState) -> String {
        switch state {
        case .noDrive: StudioLanguage.text("Connect your disc burner")
        case .checking: StudioLanguage.text("Checking the disc…")
        case .empty, .other: StudioLanguage.text("Put in a blank disc")
        case .blank: StudioLanguage.text("Burn a test disc")
        case .finished: StudioLanguage.text("Measure this disc")
        case .list: StudioLanguage.text("Choose your disc")
        case .problem: StudioLanguage.text("HoloDisc can't use this disc")
        }
    }
    /// A problem has its own reason instead.
    static func text(_ state: DiscSetupState, _ format: DiscProfile.Format = .cd) -> String {
        switch state {
        case .noDrive: StudioLanguage.text("HoloDisc finds it on its own.")
        case .checking: StudioLanguage.text("This takes a few seconds.")
        case .empty: StudioLanguage.text("Use one from the pack you want to print on.")
        case .blank: StudioLanguage.text("Burn one test disc per pack to keep your pictures straight. You’ll need another blank disc for your artwork.") + " " + burnTime(format)
        case .finished: StudioLanguage.text("Use a full disc from the pack you want to print on. This takes 2 to 3 minutes and changes nothing on it.")
        case .list: StudioLanguage.text("HoloDisc can't measure this type of disc yet, so pick yours from the list.")
        case .other: StudioLanguage.text("Use a CD-R, DVD-R, DVD+R or BD-R. This disc is another type.")
        case .problem: ""
        }
    }
    /// How long the test burn and the measurement take together.
    private static func burnTime(_ format: DiscProfile.Format) -> String {
        switch format {
        case .cd: StudioLanguage.text("It takes about 10 minutes.")
        case .dvd: StudioLanguage.text("It takes about 15 minutes.")
        case .bd: StudioLanguage.text("It takes about 30 minutes.")
        }
    }
    static var burnTest: String { StudioLanguage.text("Burn test disc") }
    static var measure: String { StudioLanguage.text("Measure") }
    static var checkAgain: String { StudioLanguage.text("Check again") }
    static var noSpareDisc: String { StudioLanguage.text("No spare disc? Choose from the list") }
    static var drive: String { StudioLanguage.text("Drive") }
    static func updates(_ name: String) -> String { StudioLanguage.text("This updates “\(name)”.") }

    // Product list
    static var listTitle: String { StudioLanguage.text("Choose from the list") }
    static var list: String { StudioLanguage.text("Pick the exact same product. The code near the center hole tells you which one you have.") }
    static var search: String { StudioLanguage.text("Brand or code") }
    static var discType: String { StudioLanguage.text("Disc type") }
    static var allTypes: String { StudioLanguage.text("All") }
    static func type(_ format: DiscProfile.Format) -> String {
        switch format {
        case .cd: "CD"
        case .dvd: "DVD"
        case .bd: "Blu-ray"
        }
    }
    static var sameCode: String { StudioLanguage.text("same maker's code as your disc") }
    static var noMatch: String { StudioLanguage.text("No match. Burn a test disc instead.") }

    // Burn and measure
    static var burning: String { StudioLanguage.text("Burning the test disc") }
    static var measuring: String { StudioLanguage.text("Measuring the disc") }
    static var keep: String { StudioLanguage.text("Leave the drive connected. Leave the disc in.") }
    static var stop: String { StudioLanguage.text("Stop") }
    static var stopping: String { StudioLanguage.text("Stopping…") }
    static var reloadTitle: String { StudioLanguage.text("Load the disc again") }
    static var reload: String { StudioLanguage.text("Open the tray, close it again, then measure. The drive needs to see the finished disc.") }
    static var openTray: String { StudioLanguage.text("Open tray") }

    // Look
    static var lookTitle: String { StudioLanguage.text("Look at the disc") }
    static var look: String { StudioLanguage.text("Tilt the disc under one lamp. Do you see four bright rings?") }
    static var ringsFaint: String { StudioLanguage.text("No, or very faint") }
    static var ringsSeen: String { StudioLanguage.text("Yes, four rings") }
    static var faintTitle: String { StudioLanguage.text("Try another brand") }
    static var faint: String { StudioLanguage.text("HoloDisc measured this pack, but its discs don't show a clear picture in this drive. Try another brand.") }

    // Ready
    static func ready(_ format: DiscProfile.Format) -> String {
        switch format {
        case .cd: StudioLanguage.text("Your CDs are ready")
        case .dvd: StudioLanguage.text("Your DVDs are ready")
        case .bd: StudioLanguage.text("Your Blu-rays are ready")
        }
    }
    static func saved(_ name: String) -> String { StudioLanguage.text("HoloDisc saved this pack as “\(name)” and uses it when you burn.") }

    // Problems
    static var problemTitle: String { StudioLanguage.text("Setup didn't finish") }
    static var cannotMeasure: String { StudioLanguage.text("This drive couldn't measure the disc. Choose the product from the list.") }
    static var tooSlow: String { StudioLanguage.text("This drive couldn't read the disc fast enough to measure it. Choose the product from the list.") }
    static var logHint: String { StudioLanguage.text("Send us the timing log so we can find out why.") }
    static var saveLog: String { StudioLanguage.text("Save timing log") }
    static var tooShort: String { StudioLanguage.text("This disc is only partly filled, so HoloDisc can't measure it. Use a full disc from the same pack, or put in a blank one to burn a test disc.") }
    static var burnStopped: String { StudioLanguage.text("The burn stopped. This disc can't be used again.") }
    static var quitTitle: String { StudioLanguage.text("HoloDisc is setting up a disc.") }
    static var quit: String { StudioLanguage.text("Stop disc setup before you quit.") }

    // Shared buttons
    static var back: String { StudioLanguage.text("Back") }
    static var cancel: String { StudioLanguage.text("Cancel") }
    static var done: String { StudioLanguage.text("Done") }

    // Settings
    static var packs: String { StudioLanguage.text("Disc packs") }
    static var noPacks: String { StudioLanguage.text("Set up a pack of discs once. HoloDisc remembers it.") }
    static var setUpPack: String { StudioLanguage.text("Set up a pack") }
    static var importPack: String { StudioLanguage.text("Import…") }
    static var exportPack: String { StudioLanguage.text("Export…") }
    static var measuredAndSeen: String { StudioLanguage.text("Measured and seen") }
    static var measured: String { StudioLanguage.text("Measured") }
    static var fromList: String { StudioLanguage.text("From the list") }
    static var name: String { StudioLanguage.text("Name") }
    static var adjust: String { StudioLanguage.text("Adjust") }
    static var twist: String { StudioLanguage.text("Twist") }
    static var twistHelp: String { StudioLanguage.text("Straight lines still curve? Move Twist a few degrees and burn again.") }
    static var readAhead: String { StudioLanguage.text("Drive delay") }
    static func readAhead(_ blocks: Int) -> String {
        switch blocks {
        case 0: StudioLanguage.text("Normal")
        case 1: StudioLanguage.text("1 block")
        default: StudioLanguage.text("\(blocks) blocks")
        }
    }
    static var readAheadHelp: String { StudioLanguage.text("Is the whole picture swirled around the hub? Choose 1 block and burn again.") }
    static var plainRing: String { StudioLanguage.text("Prevent disconnects") }
    static var plainRingHelp: String { StudioLanguage.text("Leaves a thin plain ring in the picture. Some CD drives disconnect without it.") }
    static var innerEdge: String { StudioLanguage.text("Inner edge (mm)") }
    static var outerEdge: String { StudioLanguage.text("Outer edge (mm)") }
    static func code(_ code: String) -> String { StudioLanguage.text("Code \(code)") }
    static func source(_ pack: DiscProfile) -> String {
        guard pack.source == .measured else { return pack.pickedProduct.map { "\(fromList): \($0.name)" } ?? fromList }
        let date = pack.measuredAt.flatMap { try? Date($0, strategy: .iso8601) }
        return StudioLanguage.label("Measured in {v1}", "\(pack.drive ?? "your drive")") + (date.map { StudioLanguage.label(" on {v1}", "\($0.formatted(date: .abbreviated, time: .omitted))") } ?? "")
    }
    static var saveChanges: String { StudioLanguage.text("Save changes") }
    static var measureAgain: String { StudioLanguage.text("Measure again") }
    static var delete: String { StudioLanguage.text("Delete") }
    static func deleteTitle(_ name: String) -> String { StudioLanguage.text("Delete “\(name)”?") }
    static var deleteHelp: String { StudioLanguage.text("You can't undo this. Export the pack first if you want to keep it.") }

    // Burn sheet
    static var setUpFirst: String { StudioLanguage.text("Set up this pack first") }
    static var setUpFirstText: String { StudioLanguage.text("Without it, your picture can come out twisted.") }
    static var setUp: String { StudioLanguage.text("Set up") }
    static var pack: String { StudioLanguage.text("Disc pack") }
    static var change: String { StudioLanguage.text("Change") }
    static var none: String { StudioLanguage.text("None") }
    static var setUpPackMenu: String { StudioLanguage.text("Set up a pack…") }
    static var withoutPack: String { StudioLanguage.text("Without a pack, your picture can come out twisted.") }
    static var otherDisc: String { StudioLanguage.text("The pack you used last is a different disc. Pick the one that matches.") }
    static var packSetsTrack: String { StudioLanguage.text("The disc pack sets the track. To change Twist, open Settings → Disc packs → Adjust.") }

    // A Blu-ray without a built-in track
    static var unknownDisc: String { StudioLanguage.text("HoloDisc doesn't know this disc. Set up a pack so it can measure one.") }
    static var unknownDiscBurn: String { StudioLanguage.text("HoloDisc doesn't know this disc. Without a pack, your picture will probably come out as thin rings.") }
    static var unknownDiscQueue: String { StudioLanguage.text("HoloDisc doesn't know this disc. Set up a pack, or choose Print Next again to burn anyway.") }
    static var burnAnyway: String { StudioLanguage.text("Burn anyway") }
    static var queueAnyway: String { StudioLanguage.text("Add anyway") }

    static var parallels: String { StudioLanguage.text("Parallels Desktop is open. Quit it before you burn. It can take over the drive.") }
}
