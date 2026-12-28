import HoloDiscCore

/// Every sentence of the print check. The words match `printCheckCopy` and `explain` in
/// `desktop/src/lib/printCheck.ts`.
enum PrintCheckCopy {
    static var offer: String { StudioLanguage.label("A photo of the disc shows HoloDisc what went wrong.") }
    static var open: String { StudioLanguage.label("Find the cause") }
    static var photoTitle: String { StudioLanguage.label("Take a photo of the disc") }
    static var photo: String { StudioLanguage.label("Show the whole shiny side, straight on, under one lamp. Use the back camera.") }
    static var choose: String { StudioLanguage.label("Choose photo") }
    static var other: String { StudioLanguage.label("Other photo") }
    static var outlineTitle: String { StudioLanguage.label("Fit the circles to the disc") }
    static var outline: String { StudioLanguage.label("Drag the circles onto the disc. The big one goes on the outer edge.") }
    static var outlineLabel: String { StudioLanguage.label("Photo of the disc. Move the circles with the arrow keys.") }
    static var size: String { StudioLanguage.label("Size") }
    static var check: String { StudioLanguage.label("Check my print") }
    static func ask(_ agent: String) -> String { StudioLanguage.label("Let {v1} place the circles", "\(agent)") }
    static func asking(_ agent: String) -> String { StudioLanguage.label("{v1} is looking at your photo…", "\(agent)") }
    static func askNote(_ company: String) -> String { StudioLanguage.label("This sends the photo to {v1}.", "\(company)") }
    static var placed: String { StudioLanguage.label("Circles placed. Adjust them if they are off.") }
    static var noEdge: String { StudioLanguage.label("The agent couldn't find the edge. Fit the circles yourself.") }
    static var working: String { StudioLanguage.label("Comparing your photo with the design…") }
    static var workingText: String { StudioLanguage.label("This takes about 15 seconds. The check runs on this computer.") }
    static var stop: String { StudioLanguage.label("Stop") }
    static var unsureTitle: String { StudioLanguage.label("The photo doesn't show the cause") }
    static var unsure: String { StudioLanguage.label("HoloDisc won't guess. Try a sharper photo with less glare. Fit the circles closely. If it still can't tell, measure the disc again.") }
    static var fitAgain: String { StudioLanguage.label("Fit the circles again") }
    static var yourPhoto: String { StudioLanguage.label("Your photo") }
    static var straightened: String { StudioLanguage.label("Your photo, straightened") }
    static var yourDesign: String { StudioLanguage.label("Your design") }
    static var fix: String { StudioLanguage.label("Fix this pack") }
    static var notNow: String { StudioLanguage.label("Not now") }
    static var changed: String { StudioLanguage.label("You changed this pack after the burn. HoloDisc will save the fix as a new pack.") }
    static var fixed: String { StudioLanguage.label("Pack fixed") }
    static func fixedText(_ name: String) -> String { StudioLanguage.label("“{v1}” is ready for your next burn. This disc stays as it is.", "\(name)") }
    static var notSaved: String { StudioLanguage.label("HoloDisc couldn't save the pack. Try again.") }
    static var cancel: String { StudioLanguage.label("Cancel") }
    static var done: String { StudioLanguage.label("Done") }

    /// What went wrong, in words.
    static func explain(_ finding: PrintCheck.Finding, _ format: DiscProfile.Format) -> (title: String, text: String) {
        switch finding {
        case .straight: (StudioLanguage.label("Your print is straight"), StudioLanguage.label("The photo matches your design. This pack is right."))
        case .delay(0): (StudioLanguage.label("The drive delay is wrong"), StudioLanguage.label("This pack makes up for a delay your drive doesn't have. That swirled the picture."))
        case .delay(let blocks):
            (StudioLanguage.label("Your drive answers late"), StudioLanguage.label("It runs {v1} behind, so the picture swirled around the hub. The pack can make up for it.", blocks == 1 ? StudioLanguage.label("one block") : StudioLanguage.label("{v1} blocks", "\(blocks)")))
        case .twist(let degrees): (StudioLanguage.label("Your print is twisted"), StudioLanguage.label("Changing Twist to {v1}° straightens it.", "\(degrees.formatted(.number.precision(.fractionLength(0...1))))"))
        case .product(let name): (StudioLanguage.label("This is a different disc"), StudioLanguage.label("Your {v1} has the track of “{v2}”, not the one in this pack.", "\(discName(format))", "\(name)"))
        }
    }

    private static func discName(_ format: DiscProfile.Format) -> String {
        switch format {
        case .cd: "CD"
        case .dvd: "DVD"
        case .bd: "Blu-ray"
        }
    }
}
