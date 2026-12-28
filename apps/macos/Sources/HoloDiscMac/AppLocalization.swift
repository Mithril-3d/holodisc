import Foundation
import Observation

/// User-selectable interface language for HoloDisc on macOS.
/// `.system` follows `Locale.preferredLanguages` (Japanese when `ja*`, otherwise English).
enum AppLanguage: String, CaseIterable, Identifiable, Sendable {
    case system
    case en
    case ja

    var id: String { rawValue }

    @MainActor
    var label: String {
        switch self {
        case .system: L("System")
        case .en: "English"
        case .ja: "日本語"
        }
    }
}

@MainActor
@Observable
final class LocalizationManager {
    static let shared = LocalizationManager()
    private static let defaultsKey = "HoloDisc.language.v1"

    var selected: AppLanguage {
        didSet {
            UserDefaults.standard.set(selected.rawValue, forKey: Self.defaultsKey)
        }
    }

    private init() {
        if let raw = UserDefaults.standard.string(forKey: Self.defaultsKey),
           let saved = AppLanguage(rawValue: raw) {
            selected = saved
        } else {
            selected = .system
        }
    }

    /// Resolved concrete language (`.en` or `.ja`).
    var resolved: AppLanguage {
        switch selected {
        case .en: .en
        case .ja: .ja
        case .system:
            Locale.preferredLanguages.first?.lowercased().hasPrefix("ja") == true ? .ja : .en
        }
    }

    var locale: Locale {
        Locale(identifier: resolved == .ja ? "ja_JP" : "en_US")
    }

    func string(_ key: String) -> String {
        guard resolved == .ja else { return key }
        return Self.jaMessages[key] ?? key
    }

    func string(_ key: String, _ replacements: [String: String]) -> String {
        var text = string(key)
        for (placeholder, value) in replacements {
            text = text.replacingOccurrences(of: "{\(placeholder)}", with: value)
        }
        return text
    }

    private static let jaMessages: [String: String] = [
        // Settings categories & Appearance
        "Agents": "エージェント",
        "MCP Server": "MCP サーバー",
        "AI & APIs": "AI・API",
        "Depth Models": "深度モデル",
        "Optical Drive": "光学ドライブ",
        "Appearance": "外観",
        "About": "HoloDisc について",
        "Theme": "テーマ",
        "Language": "言語",
        "System": "システム",
        "Dark": "ダーク",
        "Light": "ライト",
        "App Icon": "アプリアイコン",
        "Interaction": "操作",
        "Trackpad Haptic Feedback": "トラックパッドの触覚フィードバック",
        "Burn Status & Notifications": "書き込みステータスと通知",
        "Live Burn Activity": "ライブ書き込みアクティビティ",
        "Burn Completion Notifications": "書き込み完了通知",
        "Follow your system language or switch manually between English and Japanese.":
            "OSの言語設定に従うか、英語と日本語を手動で切り替えられます。",

        // Menu commands
        "Check for Updates…": "アップデートを確認…",
        "Install to Applications…": "アプリケーションにインストール…",
        "Undo": "元に戻す",
        "Redo": "やり直す",
        "Home": "ホーム",
        "New Project": "新規プロジェクト",
        "Open…": "開く…",
        "Open Recent": "最近使った項目を開く",
        "Clear Menu": "メニューを消去",
        "Add Curved Text": "カーブテキストを追加",
        "Add Shape": "図形を追加",
        "Platonic Solids": "正多面体",
        "Photo → 3D Hologram…": "写真 → 3D ホログラム…",
        "AI 3D Model (Meshy)…": "AI 3D モデル (Meshy)…",
        "Saved 3D Assets…": "保存済み3Dアセット…",
        "Connect Agents…": "エージェントを接続…",
        "Save": "保存",
        "Save As…": "名前を付けて保存…",

        // First launch & Disc setup / Disc packs
        "Welcome to HoloDisc": "HoloDisc へようこそ",
        "Design a picture, then burn it onto a disc. HoloDisc helps you set up your discs when you burn.":
            "デザインを作成してディスクに焼き込みます。書き込み前にディスクのセットアップをサポートします。",
        "Start designing": "デザインを始める",
        "Set up my discs": "ディスクをセットアップ",
        "Connect your disc burner": "ディスクドライブを接続してください",
        "Checking the disc…": "ディスクを確認中…",
        "Put in a blank disc": "ブランクディスクをセットしてください",
        "Burn a test disc": "テストディスクを焼く",
        "Measure this disc": "このディスクを計測する",
        "Choose your disc": "ディスクを選択",
        "HoloDisc can't use this disc": "このディスクは使用できません",
        "HoloDisc finds it on its own.": "HoloDisc が自動で検出します。",
        "This takes a few seconds.": "数秒かかります。",
        "Use one from the pack you want to print on.": "これから焼きたい箱（パック）から1枚セットしてください。",
        "It shows HoloDisc how this pack is made, so your pictures come out straight. You do this once per pack. {time}":
            "このパックのディスク特性を調べて絵が歪まないようにします。パックごとに1回だけ行います。{time}",
        "It takes about 10 minutes.": "約10分かかります。",
        "It takes about 15 minutes.": "約15分かかります。",
        "It takes about 30 minutes.": "約30分かかります。",
        "Use a full disc from the pack you want to print on. This takes 2 to 3 minutes and changes nothing on it.":
            "同じパックの書き込み済みディスクをセットしてください。2〜3分かかりますがデータは変更しません。",
        "HoloDisc can't measure this type of disc yet, so pick yours from the list.":
            "この種類のディスクはまだ自動計測できないため、リストから製品を選んでください。",
        "Use a CD-R, DVD-R, DVD+R or BD-R. This disc is another type.":
            "CD-R、DVD-R、DVD+R、または BD-R を使用してください。このディスクは対象外です。",
        "Burn test disc": "テストディスクを焼く",
        "Measure": "計測する",
        "Check again": "再確認",
        "No spare disc? Choose from the list": "予備のディスクがない場合：リストから選ぶ",
        "Drive": "ドライブ",
        "This updates “{name}”.": "「{name}」を更新します。",
        "Choose from the list": "リストから選ぶ",
        "Pick the exact same product. The code near the center hole tells you which one you have.":
            "まったく同じ製品を選んでください。中心穴付近のコードで判別できます。",
        "Brand or code": "ブランド名またはコード",
        "Disc type": "ディスクの種類",
        "All": "すべて",
        "same maker's code as your disc": "ディスクと同じメーカーコード",
        "No match. Burn a test disc instead.": "一致する製品がありません。代わりにテストディスクを焼いてください。",
        "Burning the test disc": "テストディスクを書き込み中",
        "Measuring the disc": "ディスクを計測中",
        "Leave the drive connected. Leave the disc in.": "ドライブを外さず、ディスクを入れたままにしてください。",
        "Stop": "停止",
        "Stopping…": "停止中…",
        "Load the disc again": "ディスクを入れ直してください",
        "Open the tray, close it again, then measure. The drive needs to see the finished disc.":
            "トレイを一度開けて閉じてから計測してください。ドライブに書き込み完了後のディスクを認識させる必要があります。",
        "Open tray": "トレイを開く",
        "Look at the disc": "ディスクを目視で確認してください",
        "Tilt the disc under one lamp. Do you see four bright rings?":
            "単一のライトの下でディスクを傾けてください。4本の明るいリングが見えますか？",
        "No, or very faint": "見えない／とても薄い",
        "Yes, four rings": "はい、4本見えます",
        "Try another brand": "別のブランドをお試しください",
        "HoloDisc measured this pack, but its discs don't show a clear picture in this drive. Try another brand.":
            "計測はできましたが、このドライブでは絵が鮮明に出ないようです。別ブランドのディスクをお試しください。",
        "Your CDs are ready": "CD の準備ができました",
        "Your DVDs are ready": "DVD の準備ができました",
        "Your Blu-rays are ready": "Blu-ray の準備ができました",
        "HoloDisc saved this pack as “{name}” and uses it when you burn.":
            "このパックを「{name}」として保存しました。以降の書き込みに使用します。",
        "Setup didn't finish": "セットアップを完了できませんでした",
        "This drive couldn't measure the disc. Choose the product from the list.":
            "このドライブではディスクを計測できませんでした。リストから製品を選んでください。",
        "This drive couldn't read the disc fast enough to measure it. Choose the product from the list.":
            "このドライブの読み取り速度が計測に足りませんでした。リストから製品を選んでください。",
        "Send us the timing log so we can find out why.":
            "原因調査のため、タイミングログをお送りください。",
        "Save timing log": "タイミングログを保存",
        "This disc is only partly filled, so HoloDisc can't measure it. Use a full disc from the same pack, or put in a blank one to burn a test disc.":
            "このディスクは一部しか書き込まれていないため計測できません。同じパックのフル書き込み済みディスクを使うか、ブランクディスクでテストディスクを焼いてください。",
        "The burn stopped. This disc can't be used again.":
            "書き込みが停止しました。このディスクは再利用できません。",
        "HoloDisc is setting up a disc.": "HoloDisc はディスクをセットアップ中です。",
        "Stop disc setup before you quit.": "終了する前にディスクのセットアップを停止してください。",
        "Back": "戻る",
        "Cancel": "キャンセル",
        "Done": "完了",
        "Disc packs": "ディスクパック",
        "Set up a pack of discs once. HoloDisc remembers it.":
            "同じ箱のディスクを一度セットアップすると、HoloDisc が設定を記憶します。",
        "Set up a pack": "パックをセットアップ",
        "Import…": "読み込み…",
        "Export…": "書き出し…",
        "Measured and seen": "計測・目視確認済み",
        "Measured": "計測済み",
        "From the list": "リストから選択",
        "Name": "名前",
        "Adjust": "詳細調整",
        "Twist": "ねじれ補正",
        "Straight lines still curve? Move Twist a few degrees and burn again.":
            "直線がまだ曲がる場合は、ねじれ補正を数度動かしてもう一度焼いてください。",
        "Drive delay": "ドライブ遅延",
        "Normal": "標準",
        "1 block": "1 ブロック",
        "{count} blocks": "{count} ブロック",
        "Is the whole picture swirled around the hub? Choose 1 block and burn again.":
            "絵全体が中心周りに渦巻く場合は、「1 ブロック」を選んで焼き直してください。",
        "Prevent disconnects": "切断防止リング",
        "Leaves a thin plain ring in the picture. Some CD drives disconnect without it.":
            "絵の中に細い無地リングを残します。一部のCDドライブではこれがないとUSB接続が切れることがあります。",
        "Inner edge (mm)": "内周半径 r0 (mm)",
        "Outer edge (mm)": "外周半径 r1 (mm)",
        "Code {code}": "コード {code}",
        "Save changes": "変更を保存",
        "Measure again": "再計測",
        "Delete": "削除",
        "Delete “{name}”?": "「{name}」を削除しますか？",
        "You can't undo this. Export the pack first if you want to keep it.":
            "この操作は取り消せません。残したい場合は先に書き出してください。",
        "Set up this pack first": "先にこのパックをセットアップしてください",
        "Without it, your picture can come out twisted.":
            "セットアップしないと、絵が歪むことがあります。",
        "Set up": "セットアップ",
        "Disc pack": "ディスクパック",
        "Change": "変更",
        "None": "なし",
        "Set up a pack…": "パックをセットアップ…",
        "Without a pack, your picture can come out twisted.":
            "パックを選択しないと、絵が歪むことがあります。",
        "The pack you used last is a different disc. Pick the one that matches.":
            "前回使用したパックは別のディスク用です。一致するパックを選んでください。",
        "The disc pack sets the track. To change Twist, open Settings → Disc packs → Adjust.":
            "トラック設定はディスクパックで管理されます。ねじれ補正を変更するには、設定 → ディスクパック → 詳細調整を開いてください。",
        "Parallels Desktop is open. Quit it before you burn. It can take over the drive.":
            "Parallels Desktop が起動しています。ドライブを占有する可能性があるため、書き込み前に終了してください。",
    ]
}

@MainActor
func L(_ key: String) -> String {
    LocalizationManager.shared.string(key)
}

@MainActor
func L(_ key: String, _ replacements: [String: String]) -> String {
    LocalizationManager.shared.string(key, replacements)
}
