import { useSyncExternalStore } from "react";

export const HOLODISC_LANGUAGE_STORAGE_KEY = "holodisc.language.v1";

export type LanguagePreference = "system" | "en" | "ja";
export type ResolvedLocale = "en" | "ja";

export function resolveLocale(
  preference: LanguagePreference,
  navigatorLanguage?: string,
): ResolvedLocale {
  if (preference === "ja") return "ja";
  if (preference === "en") return "en";
  const lang =
    navigatorLanguage ??
    (typeof window !== "undefined" && typeof navigator !== "undefined"
      ? navigator.language
      : "en");
  return lang.toLowerCase().startsWith("ja") ? "ja" : "en";
}

export function loadStoredLanguage(): LanguagePreference {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(HOLODISC_LANGUAGE_STORAGE_KEY);
    if (raw === "system" || raw === "en" || raw === "ja") return raw;
  } catch {
    // Storage may be unavailable in restricted environments.
  }
  return "system";
}

let currentPreference: LanguagePreference = loadStoredLanguage();
const listeners = new Set<() => void>();

export function syncDocumentLanguage(locale = getResolvedLocale()): void {
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.lang = locale;
  }
}

export function getLanguagePreference(): LanguagePreference {
  return currentPreference;
}

export function getResolvedLocale(): ResolvedLocale {
  return resolveLocale(currentPreference);
}

export function setLanguagePreference(next: LanguagePreference): void {
  if (currentPreference === next) {
    syncDocumentLanguage();
    return;
  }
  currentPreference = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(HOLODISC_LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Continue with in-memory preference.
    }
  }
  syncDocumentLanguage();
  for (const listener of listeners) listener();
}

export function subscribeLanguage(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) =>
    key in vars ? String(vars[key]) : match,
  );
}

const JA_MESSAGES: Record<string, string> = {
  // Language & Appearance settings
  "Appearance": "外観",
  "Interface Theme": "インターフェーステーマ",
  "Dark": "ダーク",
  "Light": "ライト",
  "System": "システム",
  "Dark mode keeps the optical disc stage at obsidian black for accurate hologram contrast evaluation.":
    "ダークモードは光学ディスクのステージを漆黒に保ち、ホログラムのコントラストを正確に確認できます。",
  "Language": "言語",
  "Interface Language": "表示言語",
  "Follow your system language or switch manually between English and Japanese.":
    "OSの言語設定に従うか、英語と日本語を手動で切り替えられます。",

  // Settings tabs & headers
  "Settings": "設定",
  "Settings (Ctrl+,)": "設定 (Ctrl+,)",
  "Optical Drive": "光学ドライブ",
  "MCP Server": "MCP サーバー",
  "AI & APIs": "AI・API",
  "Depth Models": "深度モデル",
  "Agents": "エージェント",
  "About": "HoloDisc について",
  "About HoloDisc": "HoloDisc について",
  "Close": "閉じる",
  "Done": "完了",
  "Cancel": "キャンセル",
  "Back": "戻る",
  "Save": "保存",
  "Save As…": "名前を付けて保存…",
  "Delete": "削除",
  "Export…": "書き出し…",
  "Import": "読み込み",
  "Import…": "読み込み…",
  "Reset": "リセット",
  "Apply": "適用",
  "Continue": "続行",
  "Retry": "再試行",
  "Refresh": "更新",

  // Sidebar footer & menus
  "Library": "ライブラリ",
  "Help": "ヘルプ",
  "Templates": "テンプレート",
  "Starter Templates": "スターターテンプレート",
  "Saved 3D Assets": "保存済み3Dアセット",
  "Hardware Guide": "ハードウェアガイド",
  "Send Feedback": "フィードバックを送る",
  "Buy Me a Coffee": "開発を支援する",
  "Load a ready-to-customize holographic disc template": "カスタマイズ可能なホログラムディスクのテンプレートを読み込みます",
  "Browse imported and generated 3D models saved for reuse": "再利用のために保存された3Dモデルを一覧表示します",
  "Recommended USB BD-R burners, blank discs & viewing lights": "おすすめのUSB BD-Rドライブ、ブランクディスク、鑑賞用ライト",
  "Send feedback, ideas, or bug reports": "フィードバック、アイデア、バグ報告を送信します",

  // Updates
  "Updates are paused while HoloDisc is busy.": "HoloDisc の処理中はアップデートを一時停止しています。",
  "Check for Updates": "アップデートを確認",
  "Check for updates daily": "毎日アップデートを確認する",
  "Check GitHub for a newer release without downloading it.": "ダウンロードせずにGitHubで新しいリリースを確認します。",
  "Save changes to the Projects Library, install HoloDisc {version} and restart.":
    "変更をプロジェクトライブラリに保存し、HoloDisc {version} をインストールして再起動します。",

  // First launch & Disc setup / Disc packs
  "Welcome to HoloDisc": "HoloDisc へようこそ",
  "Design a picture, then burn it onto a disc. HoloDisc helps you set up your discs when you burn.":
    "デザインを作成してディスクに焼き込みます。書き込み前にディスクのセットアップをサポートします。",
  "Set up my discs": "ディスクをセットアップ",
  "Start designing": "デザインを始める",
  "Disc packs": "ディスクパック",
  "Disc pack": "ディスクパック",
  "Set up a pack of discs once. HoloDisc remembers it.":
    "同じパックのディスクを一度セットアップすると、HoloDisc が設定を記憶します。",
  "Set up a pack": "パックをセットアップ",
  "Set up a pack…": "パックをセットアップ…",
  "Set up": "セットアップ",
  "None": "なし",
  "Name": "名前",
  "Adjust": "詳細調整",
  "Twist": "ねじれ補正",
  "Drive delay": "ドライブ遅延",
  "Normal": "標準",
  "1 block": "1 ブロック",
  "{count} blocks": "{count} ブロック",
  "Prevent disconnects": "切断防止リング",
  "Inner edge (mm)": "内周半径 r0 (mm)",
  "Outer edge (mm)": "外周半径 r1 (mm)",
  "Save changes": "変更を保存",
  "Measure again": "再計測",
  "Delete this pack?": "このパックを削除しますか？",
  "Pack saved to {path}": "パックを {path} に保存しました",
  "This file is not a disc pack.": "このファイルはディスクパックではありません。",
  "Measured and seen": "計測・目視確認済み",
  "Measured": "計測済み",
  "From the list": "リストから選択",
  "The pack you used last is a different disc. Pick the one that matches.":
    "前回使用したパックは別のディスク用です。一致するパックを選んでください。",
  "Connect your disc burner": "ディスクドライブを接続してください",
  "HoloDisc finds it on its own.": "HoloDisc が自動で検出します。",
  "Checking the disc…": "ディスクを確認中…",
  "This takes a few seconds.": "数秒かかります。",
  "Put in a blank disc": "ブランクディスクをセットしてください",
  "Use one from the pack you want to print on.": "これから焼きたいパックから1枚セットしてください。",
  "Burn a test disc": "テストディスクを焼く",
  "It shows HoloDisc how this pack is made, so your pictures come out straight. You do this once per pack.":
    "このパックのディスク特性を調べて絵が歪まないようにします。パックごとに1回だけ行います。",
  "Measure this disc": "このディスクを計測する",
  "Use a full disc from the pack you want to print on. This takes 2 to 3 minutes and changes nothing on it.":
    "同じパックの書き込み済みディスクをセットしてください。2〜3分かかりますがデータは変更しません。",
  "Choose your disc": "ディスクを選択",
  "HoloDisc can't measure this type of disc yet, so pick yours from the list.":
    "この種類のディスクはまだ自動計測できないため、リストから製品を選んでください。",
  "HoloDisc can't use this disc": "このディスクは使用できません",
  "Use a CD-R, DVD-R, DVD+R or BD-R. This disc is another type.":
    "CD-R、DVD-R、DVD+R、または BD-R を使用してください。このディスクは対象外です。",
  "Burn test disc": "テストディスクを焼く",
  "Measure": "計測する",
  "Check again": "再確認",
  "No spare disc? Choose from the list": "予備のディスクがない場合：リストから選ぶ",
  "Choose from the list": "リストから選ぶ",
  "Pick the exact same product. The code near the center hole tells you which one you have.":
    "まったく同じ製品を選んでください。中心穴付近のコードで判別できます。",
  "Brand or code": "ブランド名またはコード",
  "All": "すべて",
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
  "Setup didn't finish": "セットアップを完了できませんでした",
  "Save timing log": "タイミングログを保存",
  "Straight lines still curve? Move Twist a few degrees and burn again.":
    "直線がまだ曲がる場合は、ねじれ補正を数度動かしてもう一度焼いてください。",
  "Is the whole picture swirled around the hub? Choose 1 block and burn again.":
    "絵全体が中心周りに渦巻く場合は、「1 ブロック」を選んで焼き直してください。",
  "Leaves a thin plain ring in the picture. Some CD drives disconnect without it.":
    "絵の中に細い無地リングを残します。一部のCDドライブではこれがないとUSB接続が切れることがあります。",
  "Set up your discs first": "先にディスクをセットアップしてください",
  "Without it, your picture may twist or not show.":
    "セットアップしないと、絵が歪んだり見えなくなったりすることがあります。",

  // Main Studio toolbar, modes, actions
  "Home": "ホーム",
  "Design": "デザイン",
  "Motion": "モーション",
  "Mixtape": "ミックステープ",
  "Undo": "元に戻す",
  "Redo": "やり直す",
  "Burn Disc": "ディスクに焼く",
  "Burn": "焼く",
  "Export ISO": "ISO 書き出し",
  "Export": "書き出し",
  "Projects": "プロジェクト",
  "New Project": "新規プロジェクト",
  "Open Project": "プロジェクトを開く",
  "Save Project": "プロジェクトを保存",
  "Recent Projects": "最近のプロジェクト",
  "Open…": "開く…",
  "Layers": "レイヤー",
  "Add": "追加",
  "Text": "テキスト",
  "Add Curved Text": "カーブテキストを追加",
  "Shape": "図形",
  "Add Shape": "図形を追加",
  "Image": "画像",
  "3D Model": "3D モデル",
  "Photo → 3D": "写真 → 3D",
  "Photo → 3D Hologram…": "写真 → 3D ホログラム…",
  "AI 3D": "AI 3D",
  "AI Designer": "AI デザイナー",
  "Pre-Burn Review": "書き込み前レビュー",
  "Zoetrope Label": "ゾートロープラベル",
  "Print Queue": "プリントキュー",
  "Burn History": "書き込み履歴",
  "Drive Calibration": "ドライブキャリブレーション",
  "Drive calibration": "ドライブキャリブレーション",
  "Reset Camera": "カメラをリセット",
  "Preview": "プレビュー",
  "Inspector": "インスペクター",
  "Position": "位置",
  "Scale": "拡大縮小",
  "Rotation": "回転",
  "Depth": "奥行き",
  "Opacity": "不透明度",
  "Brightness": "明るさ",
  "Contrast": "コントラスト",
  "Visible": "表示",
  "Hidden": "非表示",
  "Duplicate": "複製",
  "Rename": "名前を変更",
  "Clear": "クリア",

  // Burn Sheet & Stages
  "Cancel Burn": "書き込みを中止",
  "Start Burn": "書き込みを開始",
  "Add to Queue": "キューに追加",
  "Dry Run": "ドライラン",
  "Virtual Dry-Run": "仮想ドライラン",
  "Write Speed": "書き込み速度",
  "Disc Format": "ディスク形式",
  "Eject after burn": "書き込み後に取り出す",
  "Coverage": "書き込み範囲",
  "Quick": "クイック",
  "Half": "ハーフ",
  "Full": "フル",
  "Drive": "ドライブ",
  "Status": "ステータス",
  "Ready": "準備完了",
  "Writing": "書き込み中",
  "Verifying": "検証中",
  "Finalizing": "ファイナライズ中",
  "Completed": "完了",
  "Stopped": "停止",
  "Failed": "失敗",
  "No drive detected": "ドライブが見つかりません",
  "Refresh drives": "ドライブを再検出",
  "Open Burn History": "書き込み履歴を開く",
  "No burns recorded yet.": "書き込み履歴はまだありません。",

  // Burn history & reports
  "Burn history": "書き込み履歴",
  "Last 50 burns · Stored locally": "直近50件・ローカル保存",
  "No burns yet.": "まだ書き込み履歴がありません。",
  "What do you see?": "ディスクに何が見えますか？",
  "Clear image": "くっきり見える",
  "Rings only": "リングのみ",
  "No image": "何も見えない",
  "Distorted image": "絵が歪んでいる",
  "Double image": "二重に見える",
  "Couldn’t save feedback on this device.": "このデバイスにフィードバックを保存できませんでした。",
  "Include burn details": "書き込み詳細を含める",
  "Review burn report": "レポート内容を確認",
  "Open report": "レポートを開く",
  "Details copied": "コピーしました",
  "Copy burn details": "詳細をコピー",
  "This opens a private draft in your browser. You can add a photo or video before sending.":
    "ブラウザで非公開の下書きを開きます。送信前に写真や動画を追加できます。",
  "Clear history": "履歴をクリア",
  "Delete all burn history": "書き込み履歴をすべて削除",
  "Couldn’t clear burn history.": "書き込み履歴をクリアできませんでした。",

  // Home view & Studio header
  "Search projects…": "プロジェクトを検索…",
  "Get Hardware": "推奨ハードウェア",
  "Folder…": "フォルダ…",
  "New Disc": "新規ディスク",
  "Files": "ファイル",
  "Open .holodisc Folder…": ".holodisc フォルダを開く…",
  "Open project.json…": "project.json を開く…",
  "Save Project…": "プロジェクトを保存…",
  "Save to Projects Library": "プロジェクトライブラリに保存",
  "Settings…": "設定…",
  "Open Burn Sheet…": "書き込み画面を開く…",
  "Drive calibration…": "ドライブキャリブレーション…",
  "Refresh Drives": "ドライブを再検出",
  "Eject Disc": "ディスクを取り出す",
  "No Optical Drive": "光学ドライブ未接続",
  "Show Sidebar": "サイドバーを表示",
  "Hide Sidebar": "サイドバーを隠す",
  "Show Inspector": "インスペクターを表示",
  "Hide Inspector": "インスペクターを隠す",
  "Home & Templates (Ctrl+Shift+H)": "ホームとテンプレート (Ctrl+Shift+H)",
  "More Tools": "その他のツール",
  "This updates “{name}”.": "「{name}」を更新します。",
  "same maker's code as your disc": "ディスクと同じメーカーコード",
  "Preparing disc image": "ディスクイメージを準備中",
  "Virtual Dry-Run Complete": "仮想ドライラン完了",
  "Burn Complete": "書き込み完了",
  "Dry Run Failed": "ドライラン失敗",
  "Burn Failed": "書き込み失敗",
  "Dry Run Cancelled": "ドライラン中止",
  "Burn Cancelled": "書き込み中止",
  "Virtual Laser Dry-Run": "仮想レーザードライラン",
  "Burning Hologram Disc": "ホログラムディスクに書き込み中",
  "Cancel Dry Run": "ドライランを中止",
  "Show Queue": "キューを表示",
  "Back to Setup": "設定に戻る",
  "Back to Burn Disc": "書き込み画面に戻る",
  "Continue to Burn Disc": "書き込み画面へ進む",
  "Simulate": "シミュレーション",

  // Optical drive settings
  "Default Disc Format": "デフォルトのディスク形式",
  "Default Write Speed": "デフォルトの書き込み速度",
  "Eject disc when finished": "完了時にディスクを取り出す",
  "Smart Outer-Ring Trim": "スマート外周トリム",
  "Optical Drive & Burn Defaults": "光学ドライブと書き込みの既定設定",
  "Drive maximum": "ドライブ最大速度",
  "Trim blank edge on full discs": "フルディスクの外周空白リングを自動トリム",
  "Drive details": "ドライブ詳細",
  "SCSI Transport": "SCSI トランスポート",
  "Device Path Format": "デバイスパス形式",
  "Drive compatibility": "ドライブ互換性リスト",

  // Settings — Agents, MCP, AI & APIs, Depth Models, About
  "Review Council Providers": "レビュー評議会プロバイダー",
  "Choose which configured AI providers participate in Pre-Burn Multi-Agent Optical Review alongside deterministic optical physics checks.":
    "光学物理チェックと併用して、書き込み前マルチエージェント光学レビューに参加させる AI プロバイダーを選択します。",
  "OpenAI Vision Reviewer": "OpenAI ビジョンレビュアー",
  "Anthropic Vision Reviewer": "Anthropic ビジョンレビュアー",
  "Gemini Vision Reviewer": "Gemini ビジョンレビュアー",
  "Add Key": "キーを追加",
  "Designer & Pre-Burn Automation": "デザイナーと書き込み前の自動化",
  "Default AI Designer Provider": "既定の AI デザイナープロバイダー",
  "Auto (First configured key)": "自動（最初に設定されたキー）",
  "OpenAI model": "OpenAI モデル",
  "Claude model": "Claude モデル",
  "Prompt for Pre-Burn Optical Review before writing to disc":
    "ディスクへ書き込む前に光学レビューの確認を表示する",
  "Headless Studio MCP": "ヘッドレス Studio MCP",
  "Agents can edit projects, check approximate layer placement and test a virtual drive. Use HoloDisc Studio to review, export and burn artwork. Only the original CD calibration template supports ISO export and burning through MCP.":
    "エージェントはプロジェクト編集、レイヤー配置の確認、仮想ドライブでのテストを行えます。レビュー・書き出し・実機への書き込みは HoloDisc Studio 本体で行ってください。MCP 経由の ISO 書き出しと書き込みに対応しているのは、標準の CD キャリブレーションテンプレートのみです。",
  "Executable Path": "実行ファイルパス",
  "Read-only mode (--read-only, disables burning and file writes)":
    "読み取り専用モード（--read-only：書き込みとファイル保存を無効化）",
  "Copy JSON Config": "JSON 設定をコピー",
  "Copy CLI Command": "CLI コマンドをコピー",
  "Copied MCP JSON config to clipboard.": "MCP の JSON 設定をクリップボードにコピーしました。",
  "Copied Claude CLI command to clipboard.": "Claude CLI コマンドをクリップボードにコピーしました。",
  "Copied {name} MCP config to clipboard ({path}).": "{name} の MCP 設定をクリップボードにコピーしました（{path}）。",
  "One-Click Connect": "ワンクリック接続",
  "Connected": "接続済み",
  "Connecting…": "接続中…",
  "Reconnect": "再接続",
  "Connect": "接続",
  "AI & API Keys": "AI・API キー",
  "Stored locally in your private app profile. Keys are masked, sent only to their official API endpoints, and never logged.":
    "ローカルのアプリプロファイルに保存されます。キーはマスク表示され、各公式 API エンドポイント以外には送信・記録されません。",
  "AI Disc Designer and Multi-Agent Pre-Burn Review": "AI ディスクデザイナーおよび書き込み前マルチエージェントレビュー",
  "Photo-to-3D Depth Boost, AI Disc Designer, and Multi-Agent Review": "写真→3D 深度ブースト、AI ディスクデザイナー、マルチエージェントレビュー",
  "Text-to-3D and Image-to-3D mesh generation": "テキスト／画像からの 3D メッシュ生成",
  "Saved": "保存済み",
  "Replace": "変更",
  "Depth Relief Engines": "深度レリーフエンジン",
  "On-Device Bilateral & Sobel Relief": "ローカル処理（バイラテラル＆ソーベル・レリーフ）",
  "Runs locally with zero uploads. Preserves sharp silhouettes and smooths relief surfaces.":
    "外部アップロードなしでローカル動作します。輪郭をくっきり保ちつつレリーフ面を滑らかに仕上げます。",
  "Gemini Vision Depth Boost": "Gemini ビジョン深度ブースト",
  "Optional foreground-background semantic depth prior fused with local edge relief.":
    "前景・背景のセマンティック深度推定をローカルのエッジレリーフと合成するオプション機能です。",
  "Key Configured": "キー設定済み",
  "Add Gemini Key": "Gemini キーを追加",
  "Relief Defaults": "レリーフの既定設定",
  "Default Mesh Grid Resolution": "既定のメッシュグリッド解像度",
  "Enable Gemini Vision depth boost automatically when available":
    "利用可能な場合は Gemini ビジョン深度ブーストを自動で有効にする",
  "Source Code": "ソースコード",
  "Portfolio": "ポートフォリオ",

  // Disc Setup (extra messages)
  "It takes about 10 minutes.": "所要時間は約 10 分です。",
  "It takes about 15 minutes.": "所要時間は約 15 分です。",
  "It takes about 30 minutes.": "所要時間は約 30 分です。",
  "Your CDs are ready": "CD の準備ができました",
  "Your DVDs are ready": "DVD の準備ができました",
  "Your Blu-rays are ready": "Blu-ray の準備ができました",
  "HoloDisc saved this pack as “{name}” and uses it when you burn.":
    "このパックを「{name}」として保存しました。以降の書き込みに自動で適用されます。",
  "This drive couldn't measure the disc. Choose the product from the list.":
    "このドライブではディスクを自動計測できませんでした。リストから製品を選んでください。",
  "This drive couldn't read the disc fast enough to measure it. Choose the product from the list.":
    "このドライブの読み取り速度が足りず計測できませんでした。リストから製品を選んでください。",
  "Send us the timing log so we can find out why.":
    "原因調査のため、タイミングログを保存してお送りいただけます。",
  "This disc is only partly filled, so HoloDisc can't measure it. Use a full disc from the same pack, or put in a blank one to burn a test disc.":
    "このディスクは一部しか書き込まれていないため計測できません。同じパックのフル書き込み済みディスクを使うか、ブランクディスクを入れてテストディスクを焼いてください。",
  "The disc pack sets the track. To change Twist, open Settings → Optical Drive → Disc packs → Adjust.":
    "トラック設定はディスクパックが管理しています。ねじれ補正を変更するには「設定 → 光学ドライブ → ディスクパック → 詳細調整」を開いてください。",
  "Set up this pack first": "先にこのパックをセットアップしてください",
  "Without it, your picture can come out twisted.": "未設定のままだと、絵がねじれて出力されることがあります。",

  // Burn Sheet Modal
  "Run Review…": "レビューを実行…",
  "Multi-angle preview, anaglyph & optical checks": "多角度プレビュー・アナグリフ・光学チェック",
  "Ready · Blank {profile}": "準備完了 · ブランク {profile}",
  "Calibrate…": "キャリブレーション…",
  "Refresh optical drives": "光学ドライブを再検出",
  "Eject disc tray": "ディスクトレイを開く",
  "Dry run failed": "ドライラン失敗",
  "Burn failed": "書き込み失敗",
  "The drive couldn’t finish the DVD. Share the burn details before trying another disc.":
    "ドライブが DVD の終了処理を完了できませんでした。別のディスクを試す前に書き込み詳細を共有してください。",
  "Tilt under one white LED to view.": "単一の白色 LED ライトの下で傾けてご覧ください。",
  "Browser preview mode — run HoloDisc Desktop (Windows or Linux) for direct SCSI optical burning.":
    "ブラウザプレビューモードです。実機への SCSI 書き込みには HoloDisc Desktop（Windows / Linux）を使用してください。",
  "Check the selected drive, speed and disc capacity, then refresh drives.":
    "ドライブ・書き込み速度・ディスク容量を確認し、ドライブを再検出してください。",
  "Dry run only. No disc will be written.": "ドライランのみです。ディスクには書き込まれません。",
  "Check the label for HTL. This drive could not confirm the disc type.":
    "ディスクのパッケージで HTL か確認してください。このドライブではメディア種別を判別できませんでした。",
  "This disc contains files only. No image will appear.":
    "このディスクにはファイルのみが含まれており、ホログラム像は表示されません。",
  "This DVD has no visible artwork. Add a visible layer or choose another frame.":
    "この DVD には表示可能なアートワークがありません。レイヤーを追加するか別のフレームを選んでください。",
  "DVD writes a still image. Use BD-R for stereo depth.":
    "DVD は静止画として書き込まれます。立体視（ステレオ）には BD-R を使用してください。",
  "Max write speed can soften fine 3D diffraction gratings.":
    "最大書き込み速度では微細な 3D 回折格子が甘くなることがあります。",
  "Quick 7 mm": "クイック 7 mm",
  "Half 20 mm": "ハーフ 20 mm",
  "Full {mm} mm": "フル {mm} mm",
  "The design fits inside the test ring. Choose Full for true proportions.":
    "テストリング内に収まるよう調整されます。本来の比率で焼くには「フル」を選んでください。",
  "Test spokes": "テストスポーク",
  "Advanced": "詳細設定",
  "Spiral Straightness Trim": "スパイラル直線トリム",
  "Apply to project": "プロジェクトに適用",
  "Export .iso…": ".iso を書き出し…",
  "Select .iso…": ".iso を選択…",
  "Burn .iso": ".iso を焼く",
  "Burn .iso…": ".iso を焼く…",
  "Selected .iso": "選択中の .iso",
  "Change": "変更",
  "Clear selection": "解除",
  "Choose a saved .iso image to burn": "保存済みの .iso イメージを選択する",
  "ISO Image": "ISO イメージ",
  "Burning saved .iso image directly": "保存済みの .iso イメージを直接書き込み中",
  "This drive ({drive}) firmware-limits BD-R stream recording to ~2× (~8.5 MiB/s). Choosing 4× or 6× will take the same time as 2×.":
    "このドライブ（{drive}）はファームウェア仕様で BD-R ストリーム書き込みが実質 2×（約 8.5 MiB/s）に制限されます。4× や 6× を選んでも 2× と同じ時間がかかります。",
  "Slim USB drive ({drive}): BD-R stream recording often throttles down to 2×–4× depending on media and USB power. 2× is recommended for consistent quality.":
    "スリム型 USB ドライブ（{drive}）: メディア相性や給電状況により BD-R ストリーム書き込みは 2×〜4× に自動減速することがあります。安定性重視なら 2× 推奨です。",
  "Slim USB drive ({drive}): 2× is the most tested speed for BD-R holograms; higher speeds may throttle depending on media batch.":
    "スリム型 USB ドライブ（{drive}）: BD-R ホログラムは 2× が最も実績があります。高速指定時はメディアのロットにより自動減速する場合があります。",

  // v2.3.3–v2.3.6 新機能（未知BD-R確認・写真からのねじれ診断）
  "HoloDisc doesn't know this disc. Set up a pack so it can measure one.":
    "このディスクは未登録です。計測するためにパックをセットアップしてください。",
  "HoloDisc doesn't know this disc. Without a pack, your picture will probably come out as thin rings.":
    "このディスクは未登録です。パック未設定のまま焼くと、絵柄が細いリング状に崩れる可能性があります。",
  "HoloDisc doesn't know this disc. Set up a pack, or choose Print Next again to burn anyway.":
    "このディスクは未登録です。パックをセットアップするか、そのまま焼く場合はもう一度「次を焼く」を選んでください。",
  "Burn anyway": "そのまま焼く",
  "Add anyway": "そのまま追加",
  "A photo of the disc shows HoloDisc what went wrong.":
    "焼いたディスクの写真から、ずれの原因を診断できます。",
  "Find the cause": "原因を診断する",
  "Close print check": "診断を閉じる",
  "Take a photo of the disc": "ディスクの写真を撮る",
  "Show the whole shiny side, straight on, under one lamp. Use the back camera.":
    "記録面全体が映るように、単一のライトの下で正面から背面カメラで撮影してください。",
  "Choose photo": "写真を選択",
  "Fit the circles to the disc": "円をディスクに合わせる",
  "Drag the circles onto the disc. The big one goes on the outer edge.":
    "円をドラッグしてディスクに重ねてください。外側の大きい円をディスク外周に合わせます。",
  "Check my print": "焼き上がりを診断",
  "Other photo": "別の写真を選ぶ",
  "Let {agent} place the circles": "{agent} に円を自動配置させる",
  "{agent} is looking at your photo…": "{agent} が写真を解析しています…",
  "This sends the photo to {agent}.": "この写真を {agent} に送信します。",
  "Circles placed. Adjust them if they are off.": "円を配置しました。ずれている場合は微調整してください。",
  "Comparing your photo with the design…": "写真とデザインを比較しています…",
  "This takes about 15 seconds. The check runs on this computer.":
    "約 15 秒かかります。解析はこの PC 内で実行されます。",
  "The photo doesn't show the cause": "写真から原因を特定できませんでした",
  "HoloDisc won't guess. Try a sharper photo with less glare. Fit the circles closely. If it still can't tell, measure the disc again.":
    "推測による変更は行いません。反射を抑えた鮮明な写真で円を正確に合わせ直すか、ディスクを再計測してください。",
  "Fit the circles again": "円を合わせ直す",
  "Fix this pack": "このパックを修正",
  "Pack fixed": "パックを修正しました",
  "“{name}” is ready for your next burn. This disc stays as it is.":
    "「{name}」を次回書き込み用に保存しました（今回のディスク自体は変更されません）。",
  "You changed this pack after the burn. HoloDisc will save the fix as a new pack.":
    "書き込み後にこのパックが変更されているため、修正内容は新しいパックとして保存されます。",
  "Your print is straight": "焼き上がりはまっすぐです",
  "The photo matches your design. This pack is right.": "写真がデザインと一致しています。このパック設定は正常です。",
  "Your drive answers late": "ドライブの応答遅延があります",
  "The drive delay is wrong": "ドライブ遅延の設定が合っていません",
  "This pack makes up for a delay your drive doesn't have. That swirled the picture.":
    "お使いのドライブにはない遅延を補正しているため、絵柄が渦巻いています。",
  "Your print is twisted": "絵柄がねじれています",
  "This is a different disc": "別のディスク種類です",
  "Your photo": "あなたの写真",
  "Your photo, straightened": "補正後のイメージ",
  "Your design": "元のデザイン",
  "Not now": "今はしない",
  "Use a larger photo of the whole disc.": "ディスク全体が写ったもう少し大きい写真を選んでください。",
  "HoloDisc can't open this photo. Try a JPEG or PNG.": "この写真を開けません。JPEG または PNG をお試しください。",
  "The agent couldn't find the edge. Fit the circles yourself.": "AI が外周を検出できませんでした。手動で円を合わせてください。",
  "The check stopped. Try again.": "診断が中断されました。もう一度お試しください。",
  "HoloDisc couldn't save the pack. Try again.": "パックを保存できませんでした。もう一度お試しください。",
  "The photo shows only rings. There is no picture to compare. Measure this disc again before you burn another one.":
    "リング模様しか写っておらず比較できません。次を焼く前にこのディスクを再計測してください。",
  "No picture is visible in this photo. Tilt the disc under one small lamp and take another photo.":
    "絵柄が写っていません。小さなライトの下でディスクを傾けて撮り直してください。",
  "The picture is hard to see. Move the lamp to clear the glare and take another photo.":
    "絵柄が見えにくいです。ライトの位置をずらして反射を避けて撮り直してください。",
  "No disc found in this photo. Choose a photo of the shiny side.":
    "ディスクが写っていません。記録面（光る側）の写真を選んでください。",
  "Burn an existing .iso image directly using the selected drive and speed":
    "保存済みの .iso イメージを現在のドライブ・速度設定でそのまま焼く",
  "Radial Disc Map": "ディスク半径マップ",
  "Hub": "ハブ",
  "Media": "メディア",
  "Hologram ({mm} mm)": "ホログラム ({mm} mm)",
  "Eject disc when burn completes": "書き込み完了後にディスクを取り出す",
  "Smart Trim Outer Blank Ring (stops laser past outermost artwork)":
    "外周の空白リングを自動トリム（最外周アートワーク以降でレーザー停止）",
  "CLI Fallback": "CLI コマンド（代替実行）",
  "Copy": "コピー",
  "Physical Band": "物理書き込み帯域",
  "Simulated band": "シミュレーション帯域",
  "Burn Time · Avg": "書き込み時間 · 平均",
  "Dry run time · Avg": "ドライラン時間 · 平均",
  "Burn test disc?": "テストディスクを焼きますか？",
  "Preparing five-ring test": "5 リングテストを準備中",
  "Five-ring test · 8 GiB": "5 リングテスト · 8 GiB",
  "This permanently uses one blank BD-R. Your project will not be burned.":
    "ブランク BD-R を 1 枚消費します。現在のプロジェクトは書き込まれません。",
  "Preview Spokes": "スポークをプレビュー",
  "Burn Spokes": "スポークを焼く",
  "Simulate Spokes": "スポークをシミュレート",
  "Reset 0°": "0° にリセット",
  "Use 3D Stereo": "3D ステレオに切替",
  "Use 360° Radial": "360° 放射状に切替",
  "Auto-Match": "自動一致",

  // Drive Calibration (Five-ring BD-R test)
  "Five-ring BD-R test": "5 リング BD-R テスト",
  "Prepare": "準備",
  "Inspect": "確認",
  "This burn only": "今回のみ",
  "Suggested": "推奨",
  "Check the print before saving. Your project stays unchanged.":
    "保存前に焼き上がりを確認してください。プロジェクト自体は変更されません。",
  "Remove correction": "補正を解除",
  "Save manual settings · {deg}°": "手動設定を保存 · {deg}°",
  "Match the project’s media preset to the test disc first.":
    "先にプロジェクトのメディアプリセットをテストディスクと合わせてください。",
  "Select the same drive, disc type and fixed speed as the test.":
    "テスト時と同じドライブ・ディスク種別・固定速度を選択してください。",
  "Saved profile": "保存済みプロファイル",
  "Use project settings": "プロジェクト設定を使う",
  "Use saved settings": "保存済み設定を使う",
  "Use suggestion": "推奨値を使う",
  "Forget profile": "プロファイルを削除",
  "Could not save calibration on this device.": "このデバイスにキャリブレーションを保存できませんでした。",
  "All six check bars are straight from end to end": "6 本のチェックバーが端から端までまっすぐ見える",
  "I saw a clear image with these settings": "この設定でくっきりとした像を確認できた",
  "Save profile": "プロファイルを保存",
  "Reading photo…": "写真を解析中…",
  "Import photo…": "写真を読み込む…",
  "Prepare the five-ring test": "5 リングテストの準備",
  "Select your burner, insert a blank 25 GB HTL BD-R and choose a fixed speed.":
    "ドライブを選び、ブランクの 25 GB HTL BD-R を入れて固定の書き込み速度を選択してください。",
  "Prepare five-ring test…": "5 リングテストを準備…",
  "Preparation won’t write to the disc. You’ll confirm before burning.":
    "準備段階ではディスクに書き込みません。書き込み前に確認画面が表示されます。",
  "Choose ISO…": "ISO を選択…",
  "Find the straightest bars": "最もまっすぐなバーを見つける",
  "The test writes five groups of bars on one BD-R. The straightest group tells you which setting to use.":
    "1 枚の BD-R に 5 グループのバーを書き込みます。最もまっすぐに見えるグループから最適な設定を特定します。",
  "Start with a blank disc": "ブランクディスクから始める",
  "I already burned a disc": "すでにテストディスクを焼いた",
  "Use the same drive, disc stock and speed as the test.":
    "テスト時と同じドライブ・ディスク種別・速度を使用してください。",
  "Suggested correction · {deg}°": "推奨補正値 · {deg}°",
  "Use only if these match your test.": "テスト時の条件と一致する場合のみ使用してください。",
  "Use {deg}° for this burn": "今回の書き込みに {deg}° を使う",
  "Saved on this device.": "このデバイスに保存しました。",
  "Check the shiny side": "記録面（光沢側）を確認",
  "Take the disc out. Tilt it under one small white LED and rotate it slowly.":
    "ディスクを取り出し、単一の小さな白色 LED の下でゆっくり傾けながら回転させてください。",
  "Look for five groups of short bars, like spokes on a wheel.":
    "車輪のスポークのように並んだ 5 グループの短いバーを探してください。",
  "I see the bars": "バーが見える",
  "I only see circles": "円（リング）しか見えない",
  "Choose the straightest group": "最もまっすぐなグループを選択",
  "Count the bars in that group, not the rings. If every group bends, leave the profile unsaved.":
    "リングではなく、そのグループ内のバーの本数を数えてください。すべて曲がっている場合は保存しないでください。",
  "Or import a photo": "または写真から自動判定",
  "Photograph the disc from directly above. Center the hole and crop to the full rim. Use a square photo at least 640 pixels wide.":
    "ディスクを真上から撮影し、中心穴を中央に揃えて外周いっぱいに正方形トリミング（640px 以上）してください。",
  "Curved": "曲がっている",
  "Straight": "まっすぐ",
  "Only circles": "円のみ",
  "Bars visible": "バーが見える",
  "Choose the matching burn": "該当する書き込みを選択",
  "No matching burn": "該当なし",
  "Tilt the shiny side under one small white LED. Rotate the disc slowly.":
    "記録面を単一の小さな白色 LED の下で傾け、ゆっくり回転させてください。",

  // Overflow menu & Sidebar
  "Zoetrope Decal Studio…": "ゾートロープラベル…",
  "Pre-Burn Optical Review…": "書き込み前光学レビュー…",
  "AI Disc Designer…": "AI ディスクデザイナー…",
  "Generate AI 3D (Meshy)…": "AI 3D 生成 (Meshy)…",
  "Export .ISO Image…": ".ISO イメージを書き出し…",
  "Refresh Optical Drives": "光学ドライブを再検出",
  "Add Element": "要素を追加",
  "Photo": "写真",
  "Import File…": "ファイルを読み込む…",
  "Platonic Solids": "正多面体",
  "Convert a photo into a 3D depth relief hologram (Ctrl+Shift+D)":
    "写真を 3D 深度レリーフホログラムに変換します (Ctrl+Shift+D)",

  // Drive readiness & toolbar status
  "Drive not ready": "ドライブ未準備",
  "Drive unavailable": "ドライブ利用不可",
  "Select a drive": "ドライブを選択",
  "Checking drive…": "ドライブを確認中…",
  "Unsupported disc": "非対応ディスク",
  "Disc mismatch": "ディスク不一致",
  "Disc not blank": "ブランクではありません",
  "Dry-Run Ready": "ドライラン準備完了",
  "{profile} Ready": "{profile} 準備完了",
  "Preparing {pct}%": "準備中 {pct}%",
  "Burning {pct}%": "書き込み中 {pct}%",
  "Dry run {pct}%": "ドライラン {pct}%",
  "Group": "グループ化",

  // Right pane: Inspector & Disc Settings
  "Designer": "デザイナー",
  "Disc Settings": "ディスク設定",
  "{count} Layers Selected": "{count} 件のレイヤーを選択中",
  "Mirror": "反転",
  "Snap": "スナップ",
  "Shared Shimmer Tint": "共通シマー色調",
  "Selected Layers": "選択中のレイヤー",
  "Image to 3D": "画像 → 3D",
  "3D Extrude": "3D 押し出し",
  "Photo Depth": "写真深度",
  "Thickness": "厚み",
  "Edge Bevel": "エッジ面取り",
  "Cut Out Background (BiRefNet AI)": "背景を切り抜く (BiRefNet AI)",
  "Top Arc": "上カーブ",
  "Bottom Arc": "下カーブ",
  "Font Size": "フォントサイズ",
  "Placement": "配置",
  "Ring": "リング配置",
  "Full Disc": "全面配置",
  "Ring Radius": "リング半径",
  "Angle": "角度",
  "Offset X": "X オフセット",
  "Offset Y": "Y オフセット",
  "Zoom": "ズーム",
  "3D Depth": "3D 奥行き",
  "Float Depth": "浮き出し深度",
  "Focus front face": "前面にピントを合わせる",
  "Shimmer Tint": "シマー色調",
  "Silver (Neutral)": "シルバー（ニュートラル）",
  "Warm Gold": "ウォームゴールド",
  "Crimson Red": "クリムゾンレッド",
  "Emerald": "エメラルド",
  "Electric Blue": "エレクトリックブルー",
  "Prism Solar": "プリズムソーラー",
  "Prism Nebula": "プリズムネビュラ",
  "Prism Spectrum": "プリズムスペクトル",
  "Prism Motion": "プリズムモーション",
  "3D Yaw": "3D ヨー（左右）",
  "3D Pitch": "3D ピッチ（上下）",
  "3D Roll": "3D ロール（傾き）",
  "Depth Relief": "奥行き強調",
  "Optimize depth for 3D": "3D 用に奥行きを最適化",
  "Trim & Straighten…": "トリミング・傾き補正…",
  "Relief Height": "レリーフ高さ",
  "Relief Threshold": "レリーフしきい値",
  "Invert Relief Polarity": "凹凸を反転",
  "Symmetry": "対称配置",
  "Off": "オフ",
  "L↔R": "左右",
  "T↕B": "上下",
  "Quad": "4 方向",
  "Radial": "放射状",
  "Kaleid": "万華鏡",
  "Copies": "複製数",
  "Folds": "分割数",
  "Spacing": "間隔",
  "Disc Style": "ディスクスタイル",
  "3D Stereo": "3D ステレオ",
  "Sculpted Relief": "立体レリーフ",
  "Crisp 2D": "くっきり 2D",
  "Stereo Preset": "ステレオプリセット",
  "Smooth 8-View (Full Band)": "滑らか 8 視点（フルバンド）",
  "2-View Ultra-Bright": "2 視点（超高輝度）",
  "4-View Balanced": "4 視点（バランス）",
  "532 nm Narrowband": "532 nm 狭帯域",
  "Projection": "投影方式",
  "Top Arc (12:00 / 6:00)": "上下アーク（12時 / 6時）",
  "6-Sector 360°": "6 セクター 360°",
  "360° Radial": "360° 放射状",
  "Smart Trim Outer Blank Ring": "外周の空白リングを自動トリム",
  "Multi-Disc Wall": "マルチディスク・ウォール",
  "Enabled": "有効",
  "Twin ±1 Orders": "±1 次回折を両方表示",
  "Disc Tilt": "ディスク傾き",
  "Spin": "回転",
  "Pulse": "脈動",
  "Orbit": "周回",
  "Wave": "波打ち",
  "Flip": "反転",
  "3D Turn": "3D ターン",
  "Frames": "フレーム数",
  "Illuminant": "光源タイプ",
  "Phone LED (Broadband)": "スマホ LED（広帯域）",
  "White Flashlight": "白色懐中電灯",

  // Burn Sheet detailed advice, viewing tips, parallax & SCSI chips
  "For 3D, use a single-layer 25 GB HTL BD-R. Avoid LTH, BD-RE and dual-layer discs.":
    "3D ホログラムには単層 25 GB の HTL BD-R を使用してください。LTH・BD-RE・2 層ディスクは非対応です。",
  "Use a single-layer 4.7 GB DVD-R or DVD+R for softer relief.":
    "柔らかな立体レリーフには単層 4.7 GB の DVD-R または DVD+R を使用してください。",
  "Use a 700 MB CD-R or blank CD-RW for flat line art.":
    "フラットな線画・イラストには 700 MB の CD-R またはブランク CD-RW を使用してください。",
  "Hold the disc about 35 cm away and look straight at it. Put one small white LED about 55° to the left of your line of sight. Rotate the logo to the top of the disc. If edges look doubled, try moving the disc closer.":
    "ディスクを目から約 35 cm 離して正面から見てください。小さな白色 LED を視線の左約 55° に置き、ロゴを上向きに回します。輪郭が二重に見える場合はディスクを少し近づけてみてください。",
  "Hold the disc about 35 cm away. Use one small white light about 40° to the left.":
    "ディスクを約 35 cm 離して持ち、小さな白色ライトを左約 40° の位置から当ててください。",
  "Use one white point light and tilt the disc slowly.":
    "単一の白色点光源を使い、ディスクをゆっくり傾けてご覧ください。",
  "Use a 532 nm light and tilt the disc slowly.":
    "532 nm の緑色単色光を使い、ディスクをゆっくり傾けてご覧ください。",
  "Hold a single point LED ~30° off normal (or close to your head) and tilt gently; DVD-R shows a rainbow carrier shimmer behind the hologram.":
    "単一の点光源 LED を正面から約 30° ずらして（または顔の近くから）当て、ゆっくり傾けてください。DVD-R ではホログラムの背後に虹色のシマーが見えます。",
  "Shine a single point light (phone LED held close to your head/disc axis) onto the data side and tilt slowly.":
    "単一の点光源（スマホの LED を顔やディスク軸の近くに構える）を記録面に当て、ゆっくり傾けてご覧ください。",
  "{active} of 8 views active · {travel} mm estimated movement.":
    "8 視点中 {active} 視点が有効 · 推定視差移動量 {travel} mm。",
  "Some views are dim. Try Neutral color.":
    "一部の視点が暗めです。シマー色調を「シルバー（ニュートラル）」にすると改善することがあります。",
  "Reduce depth so the edges are sharp.":
    "輪郭をくっきりさせるため、奥行きを少し抑えてください。",
  "Weak parallax. Add depth or rotate the model to see its sides.":
    "視差が弱めです。奥行きを増やすか、モデルの側面が見えるよう少し回転させてください。",
  "Spare Areas": "スペア領域",
  "0 (Valid)": "0（正常）",
  "Unknown": "不明",
  "Formatted": "フォーマット済み",
  "No Disc": "ディスクなし",

  // App.tsx — Layer Details & Grating, Motion, Files/Mixtape, Disc Settings, Dock, Context Menu
  "Layer Details & Grating": "レイヤー詳細と回折格子",
  "Tracking": "字間（トラッキング）",
  "Curvature": "湾曲率",
  "Extrusion Depth": "押し出し深さ",
  "Auto Arc Span": "自動アーク幅",
  "Arc Span": "アーク幅",
  "Curve Around Disc": "ディスクに沿って湾曲",
  "Arc Bend Strength": "湾曲の強さ",
  "Stereo View Mask": "ステレオ視点マスク",
  "Warm A": "暖色 A",
  "Cool B": "寒色 B",
  "Grating Carrier": "回折格子ピッチ",
  "Move Up": "上へ移動",
  "Move Down": "下へ移動",
  "Group symmetry": "グループ対称配置",
  "Ungroup": "グループ解除",
  "Hybrid Mixtape": "ハイブリッド・ミックステープ",
  "Add Disc Files": "ディスクにファイルを追加",
  "Add Disc Files (Zero-RAM Stream)": "ディスクにファイルを追加（ゼロ RAM ストリーム）",
  "Inner Ring": "内周リング",
  "Outer Ring": "外周リング",
  "Attached Files": "添付ファイル",
  "Media Size": "メディア容量",
  "Disk-Streamed Files ({count})": "ディスクストリーム・ファイル ({count})",
  "Memory Files ({count})": "メモリ内ファイル ({count})",
  "Mixtape Curator": "ミックステープ・キュレーター",
  "Presets": "プリセット",
  "Theme (e.g. Late Night Tokyo Jazz)…": "テーマ（例：深夜の東京ジャズ）…",
  "Curate": "生成",
  "Tilt": "チルト",
  "Spin 360°": "360° 回転",
  "Frame Clarity": "フレーム分離度",
  "Auto-Clamp": "自動調整",
  "Stop Rock": "揺動を停止",
  "Auto-Rock": "自動揺動",
  "Import Frames…": "フレームを読み込む…",
  "Frame Scrubber": "フレーム位置",
  "Turntable & Viewing": "ターンテーブルと鑑賞設定",
  "Pause Turntable": "ターンテーブルを一時停止",
  "Start 360° Turntable": "360° ターンテーブルを開始",
  "Viewing Preset": "鑑賞プリセット",
  "Studio Point Light": "スタジオ点光源",
  "Light Elevation": "光源の仰角",
  "Light Azimuth": "光源の方位角",
  "Columns": "列数",
  "Rows": "行数",
  "Disc Gap": "ディスク間隔",
  "Tile Labels": "タイル番号",
  "Inner Hub Ring (A1..L12)": "内周ハブ (A1..L12)",
  "Outer Rim (A1..L12)": "外周リム (A1..L12)",
  "Spotlight Convergence": "スポットライト収束補正",
  "Spotlight Distance": "スポットライト距離",
  "Inspect Tile {tile}": "タイル {tile} を確認",
  "Show Full Wall": "ウォール全体を表示",
  "Assembly Map": "組立マップ",
  "Reference Tracing Guide": "トレース用リファレンス画像",
  "Change Photo…": "写真を変更…",
  "Load Reference…": "参考画像を読み込む…",
  "Guide Opacity": "ガイド不透明度",
  "Optical Physics & Calibration": "光学物理とキャリブレーション",
  "Parallax Views": "視差ビュー数",
  "Spiral Shear Trim": "スパイラルシアー微調整",
  "Burn Span": "書き込み範囲",
  "Overflow": "容量超過",
  "Lab test band (64 MiB)": "ラボテスト帯域 (64 MiB)",
  "Optical Telemetry": "光学テレメトリ",
  "Dark Field": "暗視野率",
  "+1 Lobe": "+1 次回折角",
  "TIR trapped": "全反射トラップ",
  "PSN Start": "開始 PSN",
  "Burn Image": "書き込みサイズ",
  "Snap to Ring": "リングにスナップ",
  "Hide": "非表示にする",
  "Show": "表示する",
  "Bring Forward": "前面へ移動",
  "Send Backward": "背面へ移動",
  "Studio Lamp": "スタジオランプ",
  "Elevation": "仰角",
  "Azimuth": "方位角",
  "Tip: Alt+drag or middle-drag on the disc to move the studio lamp directly.":
    "ヒント: Alt + ドラッグ（または中ドラッグ）でディスク上の光源を直接動かせます。",
  "Motion Off": "モーション オフ",
  "Phone LED": "スマホ LED",
  "Flashlight": "懐中電灯",
  "Add Disc Files…": "ファイルを追加…",
  "Free Orbit": "自由回転",
  "Horizontal Tilt Only": "左右チルトのみ",
  "Vertical Tilt Only": "上下チルトのみ",
  "Lock Camera": "カメラを固定",
  "No layers yet": "レイヤーがありません",
  "Add an element above or start from a template.": "上から要素を追加するか、テンプレートから始めてください。",
  "Browse Templates": "テンプレートを見る",
  "Select two or more ring layers.": "リング配置のレイヤーを 2 つ以上選択してください。",
  "Untitled Disc": "無題のディスク",
  "Drop 3D models, Gaussian splats, or photos onto the disc":
    "3D モデル・Gaussian Splat・写真をディスク上にドロップしてください",
  "3D Studio": "3D スタジオ",
  "Phone LED (Close)": "スマホ LED（近距離）",
  "Overhead Lamp": "天井スポットライト",
  "Direct Sunlight": "直射日光",
  "532 nm Green Laser": "532 nm 緑色レーザー",
  "Studio": "スタジオ",
  "Sunlight": "太陽光",
  "Hold a point flashlight at ~35° elevation, or close to your head/disc axis to widen the bright sweet spot, and tilt gently.":
    "点光源ライトを仰角約 35°（または顔・ディスク軸の近く）に構えてゆっくり傾けると、明るいスイートスポットが広がります。",

  // ZoetropeDecalModal
  "Zoetrope Decal": "ゾートロープ・デカール",
  "Locked · {hz} Hz": "同期済み · {hz} Hz",
  "Drift {deg}°": "ズレ {deg}°",
  "Strobe-Locked": "ストロボ同期",
  "Raw Spin": "通常回転",
  "Cut Guides": "カットガイド",
  "Guides": "ガイド",
  "Current Disc": "現在のディスク",
  "Import Strip": "ストリップ読込",
  "Cosmic Orbit": "コズミック・オービット",
  "Sacred Mandala": "セイクレッド・マンダラ",
  "3D Sculpted Spin": "3D 立体スピン",
  "Wave Pulse": "ウェーブ・パルス",
  "3D Shape": "3D 形状",
  "Active Studio Disc": "現在のスタジオディスク",
  "Import Frame Strip or Images…": "フレームストリップ／画像を読み込む…",
  "Multi-file PNG/JPG sequence or horizontal sprite strip": "連番 PNG/JPG または横長スプライトシートに対応",
  "Clear Frames": "フレームをクリア",
  "Obsidian Gold": "オブシディアン・ゴールド",
  "Holographic Prism": "ホログラフィック・プリズム",
  "High-Contrast Ink": "ハイコントラスト・インク",
  "Neon Cyber": "ネオン・サイバー",
  "Ink-Saver Minimal": "インク節約ミニマル",
  "Palette": "カラーパレット",
  "Title Ring": "タイトルリング",
  "Subtitle": "サブタイトル",
  "Disc Stock": "ディスク種別",
  "Verbatim Printable (22–118 mm)": "Verbatim 印刷対応 (22–118 mm)",
  "Standard Hub (40–118 mm)": "標準ハブ (40–118 mm)",
  "Full Sticker (15–118 mm)": "全面ステッカー (15–118 mm)",
  "Custom Inner / Outer mm": "カスタム内径／外径 (mm)",
  "Inner Ø (mm)": "内径 Ø (mm)",
  "Outer Ø (mm)": "外径 Ø (mm)",
  "Camera FPS": "カメラ FPS",
  "Frames (8–24)": "フレーム数 (8–24)",
  "Turntable RPM": "ターンテーブル RPM",
  "Auto-Sync RPM": "RPM を自動同期",
  "US Letter": "US レター",
  "1-Up Centered": "1 面中央配置",
  "2-Up Stacked": "2 面縦並び",
  "Outer Strobe Rim": "外周ストロボリング",
  "Middle Counter-Track": "中周カウンタートラック",
  "Hub Ring Text": "ハブリング文字",
  "Cut Guides & Crosshair": "カットガイドと中心線",
  "1.0 mm Ink Bleed": "1.0 mm 塗り足し",
  "1:1 Scale (120 mm) · 600 DPI PNG · Vector SVG · Printable PDF":
    "原寸 1:1 (120 mm) · 600 DPI PNG · ベクター SVG · 印刷用 PDF",
  "Export SVG": "SVG を書き出し",
  "Export PNG…": "PNG を書き出し…",
  "Export PDF…": "PDF を書き出し…",
  "Print…": "印刷…",
  "Warning: ": "警告: ",
  "Note: ": "メモ: ",

  // DepthHologramModal
  "Create 3D Hologram": "写真から 3D ホログラムを作成",
  "Drop a PNG, JPEG, or WebP photo.": "PNG / JPEG / WebP 写真をドロップしてください。",
  "Drop a PNG, JPG, or WebP photo, paste (Ctrl+V), or choose a file":
    "PNG / JPG / WebP 写真をドロップ、貼り付け (Ctrl+V)、または選択してください",
  "Sending photo to Gemini Vision for depth boost…": "深度ブーストのため Gemini Vision へ送信中…",
  "Gemini Vision depth boost fused with local edge-aware bilateral relief":
    "Gemini Vision 深度ブースト＋ローカルエッジ保持レリーフ合成済み",
  "Local Sobel depth estimation — auto boost sends each photo to Gemini Vision":
    "ローカル深度推定（自動ブースト時は Gemini Vision を併用）",
  "Local Sobel edge-aware bilateral depth estimation — instant & private":
    "ローカル深度推定（高速・外部送信なし）",
  "Paste": "貼り付け",
  "Choose Photo": "写真を選択",
  "Estimated Depth Map": "推定深度マップ",
  "Source Photo": "元の写真",
  "Source": "元画像",
  "3D Relief Preview · Drag to orbit": "3D レリーフプレビュー · ドラッグで回転",
  "Relief Depth": "レリーフの深さ",
  "Background Threshold": "背景しきい値",
  "Surface Smoothing": "表面の滑らかさ",
  "Invert Polarity": "凹凸を反転",
  "Grid": "グリッド解像度",
  "Boosting…": "ブースト中…",
  "Re-run Gemini Boost": "Gemini ブーストを再実行",
  "Gemini Depth Boost": "Gemini 深度ブースト",
  "Enable Gemini Boost…": "Gemini ブーストを有効化…",
  "{count} triangles ready": "{count} ポリゴン準備完了",
  "Threshold cut all geometry — lower Background Threshold":
    "しきい値が高すぎて形状が消えました。背景しきい値を下げてください。",
  "Pick or paste a photo to generate a 3D relief mesh":
    "写真を選択または貼り付けると 3D レリーフを生成します",
  "Add to Disc": "ディスクに追加",

  // DesignAgentModal & DesignAgentPanel
  "AI Disc Designer": "AI ディスクデザイナー",
  "Offline Blueprint": "オフライン設計モード",
  "Offline Blueprint Mode active — add an OpenAI, Anthropic, or Gemini key for live AI design generation.":
    "オフライン設計モードです。AI による自動デザインには設定から OpenAI / Anthropic / Gemini の API キーを追加してください。",
  "Add API Key": "API キーを追加",
  "Describe the hologram disc you want to burn": "焼きたいホログラムディスクのイメージを入力してください",
  "Generates an optical layout with curved arc typography, a sculpted 3D centerpiece, spectral tinting, and symmetry ready for 1-click application.":
    "カーブテキスト・3D モチーフ・シマー色調・対称配置を組み合わせた光学レイアウトを生成し、ワンクリックで適用できます。",
  "Applied ✓": "適用済み ✓",
  "Apply to Disc": "ディスクに適用",
  "Composing optical disc layout…": "光学ディスクレイアウトを生成中…",
  "Ask for a disc concept, typography change, symmetry, or spectral tint…":
    "デザイン案・文字変更・対称配置・色調などを指示してください…",
  "Review": "レビュー",
  "Open Settings": "設定を開く",
  "Describe a hologram layout, dual-state tilt reveal, or 3D centerpiece. Edits apply directly with full undo support.":
    "ホログラム配置や 3D モチーフを文章で指示できます。変更はすぐ反映され、Ctrl+Z で元に戻せます。",
  "Try a Prompt": "プロンプト例",
  "Designing hologram layout...": "ホログラムレイアウトを設計中…",
  "Describe a disc design or edit…": "デザインや修正内容を入力…",
  "{count} layers on disc": "ディスク上に {count} レイヤー",
  "Ctrl+Z Undo": "Ctrl+Z で元に戻す",

  // MultiAgentReviewModal
  "Pre-Burn Optical Review": "書き込み前光学レビュー",
  "Multi-Angle Optical Strip": "多角度光学プレビュー",
  "Viewing tilts −20°, −8°, +8°, +20°": "傾き角度 −20° / −8° / +8° / +20°",
  "Red-Cyan Stereo L/R Anaglyph": "赤青ステレオ L/R アナグリフ",
  "Depth disparity": "両眼視差チェック",
  "Z-Depth & Safe-Zone Map": "Z 深度＆安全領域マップ",
  "24 mm hub · 58 mm rim": "内周 24 mm · 外周 58 mm",
  "Optical Audit Checklist": "光学チェックリスト",
  "Fix in AI Designer": "AI デザイナーで修正",
  "AI Vision Council Critique": "AI ビジョン評議会レビュー",
  "Optional — add an OpenAI, Anthropic, or Gemini key in Settings for vision critique.":
    "任意機能 — 設定で OpenAI / Anthropic / Gemini のキーを追加すると AI 画像レビューが使えます。",
  "Reviewing…": "レビュー中…",
  "Run AI Review": "AI レビューを実行",
  "Configure AI Keys": "AI キーを設定",
  "Inspecting optical proof…": "光学プルーフを検査中…",
  "Error": "エラー",
  "Download Proof PNG": "確認用 PNG を保存",
  "Dark Field Headroom": "暗視野コントラスト余裕",
  "Hub (24 mm) & Rim (58 mm) Clearance": "内周 (24 mm) / 外周 (58 mm) クリアランス",
  "Z-Depth Focus Envelope": "Z 深度フォーカス範囲",
  "3D Stereo Readiness": "3D ステレオ適正",
  "Text & Layer Contrast Score": "文字・レイヤー視認性スコア",

  // MeshyModal
  "Text → 3D": "テキスト → 3D",
  "Image → 3D": "画像 → 3D",
  "Meshy API key required": "Meshy API キーが必要です",
  "Paste Meshy API key (msy_...)": "Meshy API キーを貼り付け (msy_...)",
  "Save Key": "キーを保存",
  "Sculptural Object Prompt": "3D オブジェクトのプロンプト",
  "Describe one clear sculptural object — e.g. coiled chrome koi fish, faceted crystal owl, antique brass astrolabe…":
    "立体オブジェクトを 1 つ具体的に記述（例：とぐろを巻く錦鯉、結晶のフクロウ、真鍮のアストロラーベ…）",
  "Drop a PNG, JPEG, or WebP image.": "PNG / JPEG / WebP 画像をドロップしてください。",
  "Drop an image, paste (Ctrl+V), or upload": "画像をドロップ、貼り付け (Ctrl+V)、またはアップロード",
  "A single subject on a clean background produces the sharpest holographic mesh.":
    "背景がシンプルな単体モチーフほど、くっきりしたホログラム 3D メッシュになります。",
  "Choose Image": "画像を選択",
  "Paste Clipboard": "クリップボードから貼付",
  "Art Style": "アートスタイル",
  "Realistic": "リアル",
  "Sculpture": "彫刻",
  "PBR": "PBR",
  "Topology": "トポロジー",
  "Triangle": "三角メッシュ",
  "Target Polycount": "目標ポリゴン数",
  "Fast / Crisp": "高速・シャープ",
  "Balanced": "バランス",
  "Detailed": "高精細",
  "High Relief": "ハイレリーフ",
  "Generating…": "生成中…",
  "Downloaded & normalized — ready to insert straight onto your disc.":
    "ダウンロード・正規化完了。そのままディスクに配置できます。",
  "Tracked live in the Activity Queue. You can cancel anytime.":
    "アクティビティキューで進捗を追跡しています。いつでも中止できます。",
  "Import 3D / Splat…": "3D / Splat を読込…",
  "Cancel Generation": "生成を中止",
  "Continue in Background": "バックグラウンドで続行",
  "Regenerate": "再生成",
  "Generate 3D Model": "3D モデルを生成",

  // SplatPrepModal
  "Trim & Straighten": "トリミング・傾き補正",
  "Prepare 3D Import": "3D 読み込み準備",
  "View": "視点",
  "Front": "正面",
  "Side": "側面",
  "Top": "上面",
  "Wireframe": "ワイヤーフレーム",
  "Shaded": "シェーディング",
  "Flip 180°": "180° 反転",
  "Yaw −90°": "左右 −90°",
  "Yaw +90°": "左右 +90°",
  "Pitch +90°": "上下 +90°",
  "Straighten": "傾き補正",
  "Yaw": "ヨー (左右)",
  "Pitch": "ピッチ (上下)",
  "Roll": "ロール (傾き)",
  "3D Crop Box": "3D クロップ範囲",
  "Radial Trim": "放射トリム",
  "Min X (Left)": "最小 X (左)",
  "Max X (Right)": "最大 X (右)",
  "Min Y (Floor)": "最小 Y (下)",
  "Max Y (Top)": "最大 Y (上)",
  "Min Z (Back)": "最小 Z (奥)",
  "Max Z (Front)": "最大 Z (手前)",
  "Reset All": "すべてリセット",
  "Apply Trim": "トリムを適用",

  // ActivityQueueDrawer
  "Activity Queue": "アクティビティキュー",
  "{count} queued": "{count} 件待機中",
  "Auto paused": "自動実行一時停止",
  "Auto on": "自動実行 オン",
  "Auto off": "自動実行 オフ",
  "Print the next design 10 seconds after a compatible blank disc is detected.":
    "対応するブランクディスクを検出したら 10 秒後に次のデザインを自動書き込みします。",
  "Auto": "自動",
  "Virtual drive": "仮想ドライブ",
  "Add Current Design": "現在のデザインを追加",
  "Dry Run Next": "次をドライラン",
  "Print Next": "次を書き込む",
  "Preparing burn…": "書き込みを準備中…",
  "Starting…": "開始中…",
  "Open Visualizer": "ビジュアライザーを開く",
  "Eject": "取り出し",
  "Generations & Tasks ({count})": "生成・タスク ({count})",
  "Clear done": "完了済みをクリア",

  // SavedAssetsList, MediaStock, FullParallax, BurnStage, HomeModal, HomeView, DvdCalibration
  "No saved 3D assets yet": "保存済み 3D アセットはまだありません",
  "Imported .OBJ/.STL models and generated AI 3D meshes are saved here automatically for reuse across discs.":
    "読み込んだ .OBJ / .STL モデルや生成した AI 3D メッシュがここに自動保存され、他のディスクでも再利用できます。",
  "3D Models": "3D モデル",
  "Added": "追加済み",
  "Media Stock": "メディア種別",
  "Standard BD-R": "標準 BD-R",
  "Custom radii…": "カスタム半径…",
  "Inner, outer (mm)": "内周, 外周 (mm)",
  "23.9–24.1, 57.9–58.1 mm · Up to 9 decimal places": "23.9〜24.1, 57.9〜58.1 mm · 小数点以下 9 桁まで",
  "Full parallax preview": "フルパララックス・プレビュー",
  "Preview unavailable": "プレビューを利用できません",
  "Drag to look around the 3D model. This simulation shows horizontal and vertical movement. Standard burns encode one axis.":
    "ドラッグして 3D モデルを上下左右から確認できます（通常書き込みは横 1 軸の視差をエンコードします）。",
  "Preparing stream…": "ストリームを準備中…",
  "No data written yet.": "まだデータは書き込まれていません。",
  "Initializing burner…": "ドライブを初期化中…",
  "Open .holodisc Folder": ".holodisc フォルダを開く",
  "Open project.json": "project.json を開く",
  "Just now": "たった今",
  "Open": "開く",
  "Remove": "削除",
  "Remove?": "削除しますか？",
  "Grid View": "グリッド表示",
  "List View": "リスト表示",
  "No saved discs yet": "保存済みディスクはまだありません",
  "Start a blank disc, pick a starter template below, or drop .holodisc, 3D models, splats, or images here.":
    "新規ディスクを作成するか、下のテンプレートを選ぶか、.holodisc / 3D モデル / 画像をドロップしてください。",
  "Autosave": "自動保存",
  "Drop to Open or Import into HoloDisc": "ドロップして HoloDisc で開く／読み込む",
  "Supports .holodisc, .obj, .stl, .glb, .ply, .splat, and PNG/JPG/WebP/SVG images":
    ".holodisc / .obj / .stl / .glb / .ply / .splat / PNG・JPG・WebP・SVG に対応",
  "DVD calibration": "DVD キャリブレーション",
  "Experimental DVD contrast": "実験的 DVD コントラスト",
  "Use only measurements from this disc batch.": "このディスクロットの実測値のみを使用してください。",
  "Inner radius (mm)": "内周半径 (mm)",
  "Track pitch (µm)": "トラックピッチ (µm)",
  "Checking temporary space…": "一時領域の空き容量を確認中…",
  "Choose a fixed write speed.": "固定の書き込み速度を選択してください。",
  "Select your burner and insert a blank HTL BD-R.": "ドライブを選び、ブランクの HTL BD-R をセットしてください。",
  "Select your burner and load a matching blank BD-R.": "ドライブを選び、一致するブランク BD-R をセットしてください。",
  "DVD still": "DVD 静止画",
  "CD reflective etching": "CD 反射エッチング",
  "Unmark": "未焼成に戻す",
  "Mark Burned": "書き込み済みにする",

  // Extra keys from Translator C
  "Dry-Run Done": "ドライラン完了",
  "Burn Done": "書き込み完了",
  "Preparing": "準備中",
  "Burning": "書き込み中",
  "Prints in {secs} s": "{secs} 秒後に書き込み開始",
  "+{count} in queue": "待機中 +{count} 件",
  "+{count} more": "他 +{count} 件",
  "Activity and Burn Queue": "アクティビティと書き込みキュー",
  "Open Burn Visualizer": "書き込みビジュアライザーを開く",
  "Cancel countdown and turn off Auto": "カウントダウンを中止して自動実行をオフ",
  "Collapse queue": "キューを折りたたむ",
  "Expand queue": "キューを展開",
  "Dismiss completed queue items": "完了したキュー項目を閉じる",
  "Dismiss": "閉じる",
  "Queued designs": "待機中のデザイン",
  "Max": "最大",
  "Remove {title} from queue": "「{title}」をキューから削除",
  "Remove from queue": "キューから削除",
  "Cancel task": "タスクを中止",
  "Cancel {title}": "「{title}」を中止",
  "Dismiss {title}": "「{title}」を閉じる",
  "{count} tris": "{count} ポリゴン",
  "Remove from Saved 3D Assets": "保存済み 3D アセットから削除",
  "Remove {name}": "「{name}」を削除",
  "Media Stock Preset": "メディア種別プリセット",
  "Full parallax simulation": "フルパララックス・シミュレーション",
  "Model layers only": "3D モデルレイヤーのみ",
  "Burned hologram disc preview": "書き込み済みホログラムディスクのプレビュー",
  "Measured {speed} MiB/s": "実測 {speed} MiB/s",
  "{elapsed} elapsed": "経過 {elapsed}",
  "HoloDisc Home": "HoloDisc ホーム",
  "Close Home": "ホームを閉じる",
  "View mode": "表示切替",
  "Open .holodisc or project.json file": ".holodisc または project.json を開く",
  "Open .holodisc project folder": ".holodisc プロジェクトフォルダを開く",
  "{count} disc": "{count} 枚のディスク",
  "{count} discs": "{count} 枚のディスク",
  "No saved discs matching \"{query}\"": "「{query}」に一致する保存済みディスクがありません",
  "{count} layer": "{count} レイヤー",
  "{count} layers": "{count} レイヤー",
  "{count} templates": "{count} 件のテンプレート",
  "Reveal in Explorer": "エクスプローラーで表示",
  "Reveal in Finder": "Finder で表示",
  "Show in Files": "ファイルマネージャーで表示",
  "Measured geometry · {radius} mm · {pitch} µm": "実測ジオメトリ · {radius} mm · {pitch} µm",
  "3D Sculpted": "3D レリーフ",
  "2D Crisp": "2D くっきり",
  "Uses one blank BD-R.": "ブランク BD-R を 1 枚使用します。",
  "This drive or disc could not be matched to a test preset. Check the media ID before continuing.":
    "このドライブまたはディスクに一致するテストプリセットが見つかりません。メディア ID を確認してください。",
  "Viewing tip": "鑑賞のコツ",
  "{pct}% · Nothing has been written. You’ll confirm before burning.":
    "{pct}% · まだディスクには書き込んでいません。書き込み前に確認画面が出ます。",
  "Laser": "レーザー",
  "Requested {speed}": "指定速度 {speed}",
  "DVD writes frame {frame} as a still. Use BD-R for motion.":
    "DVD ではフレーム {frame} が静止画として書き込まれます。モーションには BD-R を使用してください。",
  "Radial 3D array uses Top-Arc projection — side copies will nod up–down instead of tilting left–right.":
    "放射状 3D 配置で上下アーク投影が選ばれています（左右の複製が上下に傾きます）。",
  "Disc style is {style} — switch to 3D Stereo for binocular depth parallax.":
    "現在のスタイルは「{style}」です。両眼立体視には「3D ステレオ」へ切り替えてください。",
  "Use {speed}": "{speed} を使用",
  "No verified preset for this media ID. Check contrast with calibration rings before a full burn.":
    "このメディア ID の検証済みプリセットがありません。本番前にキャリブレーションリングでコントラストを確認してください。",
  "Match spiral calibration to {label}.": "スパイラル補正を {label} に合わせてください。",
  "Can’t see your burner?": "ドライブが表示されませんか？",
  "Linux drive setup": "Linux ドライブ設定ガイド",
  "Tile {tile} · {cols}×{rows} Wall": "タイル {tile} · {cols}×{rows} ウォール",
  "{burned}/{active} active burned": "{burned}/{active} 枚書き込み済み",
  "Tile {tile} has no artwork in its active ring — you can skip burning it.":
    "タイル {tile} にはアートワークがないため、書き込みをスキップできます。",
  "Simulate the calibration spokes without writing a disc.":
    "ディスクに書き込まず、キャリブレーションスポークをシミュレートします。",
  "Next Tile ({tile})": "次のタイル ({tile})",
  "Simulate tile {tile}": "タイル {tile} をシミュレート",
  "Burn Tile {tile}": "タイル {tile} を焼く",

  // Extra keys from Translator A (Zoetrope, Depth, SplatPrep)
  "{rpm} RPM · {frames} frames · {fps} fps · {hz} Hz strobe":
    "{rpm} RPM · {frames} コマ · {fps} fps · {hz} Hz ストロボ",
  "12h Index · {stock} · 15 mm Spindle": "12 時基準 · {stock} · 15 mm スピンドル",
  "Gate 12h · Frame {current} / {total}": "12 時ゲート · コマ {current} / {total}",
  "Pause spin": "回転を一時停止",
  "Play spin": "回転を再生",
  "Toggle Clockwise / Counter-Clockwise": "時計回り／反時計回りを切替",
  "Shutter ≤ 1/{denom} s": "シャッター ≤ 1/{denom} 秒",
  "Renders {count} rotated 3D snapshots from your active disc layers around the spindle ring.":
    "現在のディスクレイヤーを回転させた {count} コマの 3D スナップショットをスピンドル周りに配置します。",
  "Drift {deg}°/step": "ズレ {deg}°/コマ",
  "Paper size": "用紙サイズ",
  "Sheet layout": "印刷レイアウト",
  "Unlocked strobe timing (drift {deg}°/step). Click Auto-Sync RPM for stationary motion.":
    "ストロボ同期がズレています（{deg}°/コマ）。静止表示にするには「RPM を自動同期」を押してください。",
  "Strobe frequency ({hz} Hz) is below 1:1 lock at {fps} fps. Raise RPM or frame count.":
    "ストロボ周波数 ({hz} Hz) が {fps} fps の 1:1 同期を下回っています。RPM またはコマ数を上げてください。",
  "Disc advances {stride} slots per {fps} fps snap (sub-harmonic playback).":
    "{fps} fps あたり {stride} スロット進行します（サブハーモニック再生）。",
  "Narrow printable band ({mm} mm). Frame detail will be small.":
    "印刷可能帯域が狭い（{mm} mm）ため、各コマのディテールが小さくなります。",
  "Frame aspect {ratio}:1 is narrow ({w}×{h} mm). Lower frame count or enable Middle Ring to widen cells.":
    "コマの縦横比が細長い（{ratio}:1、{w}×{h} mm）です。コマ数を減らすか中周リングを調整してください。",
  "Frame aspect {ratio}:1 is wide ({w}×{h} mm). Increase frame count for smoother animation.":
    "コマが横長（{ratio}:1、{w}×{h} mm）です。コマ数を増やすと滑らかなアニメになります。",
  "High rim speed ({speed} m/s): use bright direct light and shutter <= 1/{denom} s.":
    "外周速度が高め（{speed} m/s）です。明るい直射光と 1/{denom} 秒以下のシャッター速度を推奨します。",
  "Import a horizontal frame strip or multiple PNG/JPG frames to populate the ring.":
    "横長スプライトシートまたは複数枚の PNG/JPG 画像を読み込んでください。",
  "Add a Gemini API key in Settings → AI & APIs to enable Vision Depth Boost.":
    "Vision 深度ブーストを使うには「設定 → AI・API」で Gemini API キーを追加してください。",
  "Press Ctrl+V / ⌘V to paste an image from your clipboard.":
    "Ctrl+V / ⌘V でクリップボードの画像を貼り付けられます。",
  "No image found on clipboard.": "クリップボードに画像が見つかりませんでした。",
  "Clipboard read blocked — press Ctrl+V / ⌘V directly in this dialog.":
    "クリップボードの読み取りがブロックされました。この画面上で直接 Ctrl+V / ⌘V を押してください。",
  "Reset orbit angle": "視点角度をリセット",
  "Configure Gemini API key for optional Vision depth boost":
    "Vision 深度ブースト用に Gemini API キーを設定します",
  "{kept} / {total} tris kept · Drag to orbit": "{kept} / {total} ポリゴン保持 · ドラッグで回転",
  "Reset orientation": "向きをリセット",
  "Outlier Trim & Center": "外れ値除去＆中央揃え",
  "Auto-trim outer 3.5% background outliers, center, and auto-scale":
    "外周 3.5% の背景ノイズを自動除去し、中央揃え・自動スケールします",

  // Extra keys from Translator B (Review, DesignAgent, Meshy)
  "Ready with {providers}": "{providers} で準備完了",
  "No signal": "信号なし",
  "Strong polycarbonate contrast around luminous glints.": "暗視野コントラストが十分に確保されています。",
  "Very sparse artwork — scale up centerpiece or add text.": "アートワークが非常に少ないため、モチーフを拡大するか文字を追加してください。",
  "Low dark field washes out diffraction contrast. Aim for 50–88%.": "暗視野率が低くコントラストが薄くなりがちです（目安: 50〜88%）。",
  "Artwork stays cleanly inside the 24–58 mm burnable annulus.": "アートワークは 24〜58 mm の書き込み可能範囲内に収まっています。",
  "Bright pixels crowd the clamping hub or outer bevel — inset radius by 1–2 mm.": "内周ハブまたは外周端に近すぎます。半径を 1〜2 mm 内側へ寄せてください。",
  "Extreme Z-depth can introduce angular blur under wide LEDs.": "Z 深度が極端なため、広角 LED 下で輪郭がボケる可能性があります。",
  "Flat Z profile — increase Depth Scale or Z-Offset for binocular pop.": "Z 深度が平坦です。立体感を出すには奥行き強調または浮き出し深度を上げてください。",
  "No visible layers on disc.": "ディスク上に表示中のレイヤーがありません。",
  "AI Provider": "AI プロバイダー",
  "Auto ({provider})": "自動 ({provider})",
  "(No key)": "（未設定）",
  "Architectural Zen Disc": "建築的な禅ディスク",
  "Cyberpunk Vinyl Mixtape": "サイバーパンク・レコード風",
  "Botanical Relief Medallion": "ボタニカル・レリーフ",
  "Celestial Astrolabe 360°": "天球アストロラーベ 360°",
  "Minimalist Swiss Typography": "ミニマル・スイスタイポ",
  "AI Designer backend": "AI デザイナーのバックエンド",
  "AI & API Settings": "AI・API 設定",
  "Clear Conversation": "会話をクリア",
  "Add a {provider} API key in Settings to design and edit discs conversationally.":
    "チャット形式でディスクをデザインするには、設定で {provider} の API キーを追加してください。",
  "Applied 1 edit": "1 件の編集を適用しました",
  "Applied {count} edits": "{count} 件の編集を適用しました",
  "Queued 1 AI asset": "1 件の AI アセットをキューに追加しました",
  "Queued {count} AI assets": "{count} 件の AI アセットをキューに追加しました",
  "Apply Design (Enter)": "デザインを適用 (Enter)",
  "Apply Design": "デザインを適用",
  "1 layer on disc": "ディスク上に 1 レイヤー",
  "Settings → AI & APIs": "設定 → AI・API",
  "Cancelled by user": "ユーザーにより中止されました",
  "Cancelled": "中止済み",
  "Clipboard read blocked — press Ctrl+V / ⌘V directly.":
    "クリップボード読み取りがブロックされました。直接 Ctrl+V / ⌘V を押してください。",
  "Add a Meshy API key below or in Settings → AI & APIs.":
    "下に Meshy API キーを入力するか、「設定 → AI・API」で設定してください。",
  "Submitting task to Meshy…": "Meshy へタスクを送信中…",
  "Submitting generation task…": "生成タスクを送信中…",
  "Sculpting 3D geometry…": "3D ジオメトリを生成中…",
  "Queued on Meshy…": "Meshy のキューで待機中…",
  "Sculpting 3D mesh ({pct}%)…": "3D メッシュを生成中 ({pct}%)…",
  "Downloading generated 3D mesh…": "生成された 3D メッシュをダウンロード中…",
  "Downloading 3D mesh…": "3D メッシュをダウンロード中…",
  "3D model ready": "3D モデルの準備ができました",
  "Quad (Mesh)": "四角メッシュ",

  // Final QA audit remaining keys (BurnSheet, ActivityQueue, Viewing Presets)
  "Dry-Run": "ドライラン",
  "A BDR-UD03 with CMC BA5 produced no visible image in a reported burn. Check contrast with calibration rings first.":
    "BDR-UD03 と CMC BA5 の組み合わせでは像が見えない報告があります。先にキャリブレーションリングでコントラストを確認してください。",
  "Connect your drive, then select Refresh drives. If you just installed the DEB or RPM, reconnect your USB drive to apply the included access rules.":
    "ドライブを接続して「ドライブを再検出」を押してください。DEB/RPM をインストールした直後は、アクセスルール反映のため USB を挿し直してください。",
  "The AppImage doesn’t install drive rules. If Linux denies access, check your drive permissions.":
    "AppImage 版はドライブルールを自動設定しません。アクセス拒否される場合は Linux のドライブ権限を確認してください。",
  "Written band is only {mm} mm wide — choose Quick 7 mm, Half 20 mm, or {full} for a wider band.":
    "書き込み帯域が {mm} mm しかありません。より広い範囲にはクイック 7 mm・ハーフ 20 mm・{full} を選んでください。",
  "Burn calibration spokes only. This uses a blank disc. Your project and files are excluded. {size} ({time} to write at {speed}).":
    "キャリブレーション用スポークのみを書き込みます（ブランクディスクを 1 枚消費、プロジェクトとファイルは含まれません）。{size}（{speed} で {time}）。",
  "BD Wide Stereo (0.32 µm)": "BD ワイドステレオ (0.32 µm)",
  "Place a point light to the right (3:00) at 28° elevation (~62° from normal) and view from directly overhead (0°). Illuminates the 12:00/6:00 bowtie across a 48° stereo sweep.":
    "点光源を右側（3 時方向）・仰角 28° に置き、真上（0°）から見てください。12 時／6 時の範囲で 48° の広い立体視が得られます。",
  "BD 360° Turntable (0.32 µm)": "BD 360° ターンテーブル (0.32 µm)",
  "Place a point light on the left (9:00) at 21° elevation and look from 6:00 at 34° elevation while spinning 360° (~73% continuous visibility).":
    "点光源を左側（9 時方向）・仰角 21° に置き、6 時方向・仰角 34° から見ながら 360° 回転させます（約 73% 連続視認可能）。",
  "BD Near-Axis 360° (0.32 µm)": "BD 軸近傍 360° (0.32 µm)",
  "Hold a phone LED or overhead pin LED close to the disc's rotation axis (~12° from normal) to widen the bright sweet spot; spinning on a motorized turntable sweeps the visible window around the full 360° disc (binocular 3D stereo peaks at 12:00/6:00).":
    "スマホ LED や点光源をディスク回転軸の近く（正面から約 12°）に構えると明るいスイートスポットが広がり、ターンテーブル回転で 360° 連続表示できます。",
  "DVD still (0.74 µm)": "DVD 静止画 (0.74 µm)",
  "Place a point light to the right (3:00) at 59° elevation (~31° from normal) and view from overhead.":
    "点光源を右側（3 時方向）・仰角 59° に置き、真上から見てください。",
  "BD Stereo": "BD ステレオ",
  "BD 360°": "BD 360°",
  "BD Axis": "BD 軸近傍",
  "DVD": "DVD",
};

export function translate(
  text: string,
  vars?: Record<string, string | number>,
  locale: ResolvedLocale = getResolvedLocale(),
): string {
  const base = locale === "ja" ? (JA_MESSAGES[text] ?? text) : text;
  return interpolate(base, vars);
}

export function useI18n() {
  const preference = useSyncExternalStore(
    subscribeLanguage,
    getLanguagePreference,
    () => "en" as LanguagePreference,
  );
  const locale = resolveLocale(preference);
  return {
    preference,
    locale,
    setLanguage: setLanguagePreference,
    t: (text: string, vars?: Record<string, string | number>) =>
      translate(text, vars, locale),
  };
}
