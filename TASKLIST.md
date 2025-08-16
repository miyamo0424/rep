rep v0.1 バイブコーディング用タスクリスト
0. プロジェクト初期化（骨子）

- [x] Vite で React + TypeScript 雛形を作成（vitest, react-router-dom@6, zustand, react-hook-form, zod, dayjs, react-calendar を追加）

- [x] Lint/Format 設定（ESLint + Prettier）

- [x] ソース構成雛形作成

- [x] `src/app/`（エントリ/AppShell/ルーティング）

- [x] `src/shared/`（デザイン基盤・共通UI）

- [x] `src/state/`（Zustand ストア・selectors）

- [x] `src/features/`（main/records/calendar/analysis）

- [x] `src/lib/`（XP/PR/日付/ユーティリティ）

- [x] `src/types/`（型定義）

- [x] `src/test/`（単体/コンポーネント/（E2E は保留））

- [x] ルーティング骨子（/main, /records, /calendar, /analysis）とリダイレクト（/→/main）

1. デザイン基盤（MUI 非依存）

- [x] テーマトークン定義（CSS Variables）

- [x] ダークテーマの土台（html, body, #root の背景/文字色、フォント、ベース間隔スケール）

- [x] タイポグラフィ・スペーシング・シャドウのユーティリティクラス（または CSS Modules）

- [x] フォーカスリング、キーボード操作、コントラスト比を満たす基本スタイル

2. 共通 UI コンポーネント（先に作る）

以降の各ページは必ず下記の共通コンポーネントだけで組み立てる

- [x] AppBar：左=アプリ名、右=設定（プレースホルダ）

- [x] BottomNav：4タブ（メイン/記録/カレンダー/分析）

- [x] Button：primary / secondary / ghost、disabled、loading 対応

- [ ] IconButton：丸ボタン（設定/メニュー等）

- [ ] FAB：右下固定の主要アクション（＋）

- [ ] Card：標準カード（パディング/角丸/影）

- [x] Chip：選択可能チップ（タグ・複数選択対応）

- [x] TextField：text/number/search、エラー表示、react-hook-form 連携

- [x] Select（簡易）：「タグ選択」用（複数/単一）

- [x] Modal：汎用モーダル（フォーカストラップ/ESC閉じ）

- [x] ConfirmDialog：削除確認用

- [ ] BottomSheet：カレンダー当日詳細用（ドラッグで閉じる/スクロール内側制御）

- [x] Tabs：["MAX/直近", "履歴"]

- [x] Toast：右下トースト（自動クローズ）

- [ ] ProgressBar：XPバー（比率/ラベル表示）

- [x] SearchBar：検索入力 + クリア + サブミット

3. 型定義・ストア（localStorage 永続化）

- [x] 型：設計書 6.4 の型を `src/types/db.types.ts` に実装（ID, Tag, Exercise, WorkoutSession, WorkoutSet, PersonalRecord, XpEvent, User, DB）

- [x] 初期 DB：__version:1, user:{ level:1, xp:0 } を持つ空スナップショット

- [x] Zustand ストア（useStore）

- [x] db: DB と persist（キー：rep:v1:db、version:1、migrate 雛形）

- [x] アクション：
  - [x] addExercise(name, tagIds)
  - [x] updateExercise(id, patch)
  - [x] deleteExercise(id)（関連セット削除は v0.1 では行わずスコープ内のまま）
  - [x] addSessionWithSets(date, items[])（セッション作成とセット一括追加）
  - [x] recordPersonalRecord(pr)（PR 登録）
  - [x] appendXpEvent(e)（XP イベント重複防止込み）
  - [x] grantXp(amount)（レベルアップ判定まで）

- [x] Selectors：
  - [x] 種目一覧/タグ一覧
  - [x] 種目ごとの最新セット（日時降順の先頭）
  - [x] 種目ごとのMAX重量（weight 最大）
  - [x] 日別のワークアウトグループ（降順）
  - [x] 継続日数（streak） 計算（WorkoutSession.date 連続判定）

4. ビジネスロジック（XP/レベル/PR/1RM）

- [x] requiredXp(nextLevel)：round(100 * n^1.5)（設計書 5.2）

- [x] vibrate(pattern?)：Web Vibration API ユーティリティ（振動ラッパー実装）

- [x] PR 判定
  - [x] isNewWeightPR(exerciseId, weight)
  - [x] isNewRepPR(exerciseId, weight, reps)（同重量・回数更新）

- [x] 推定 1RM（Epley）：w * (1 + reps/30)（保持のみ。表示切替は将来）

- [x] XP 付与（設計書 5.1 どおり）
  - [x] セット保存：1 セット +5 XP
  - [x] セッション完了ボーナス（当日 4 セット以上・未付与時のみ）+20 XP
  - [x] PR：重量 +30 / レップ +20
  - [x] 継続ボーナス：+10 * min(streak, 7)
  - [x] 重複防止：xp_event(kind, refId) 的管理（同セット再編集/削除で再付与しない）
  - [x] レベルアップ：while (xp >= requiredXp(level+1)) で多段上がり対応、トースト/振動

5. 検索/絞り込み（設計書 7）

- [x] 種目リストの検索（前方/部分一致）

- [x] タグのチップ複数選択 → 種目フィルタ

- [x] 記録タブ（MAX/直近）タグ絞り込み

6. ページ実装（共通コンポーネントのみで組み立て）
6-1. AppShell/ナビ

- [x] AppShell：AppBar（LV/XP表示チップ領域）+ Outlet + BottomNav

- [x] メイン画面のみ LevelXpBar を常時表示（他タブは AppBar 内チップ）

6-2. メイン（種目管理）

- [x] ヘッダ：LevelXpBar

- [x] 検索バー + タグチップ群（複数選択）

- [x] 種目カードリスト

- [x] 左：種目名 + タグ（Chip）

- [x] 右：[実施] ボタン + 3点メニュー（編集/削除）

- [x] モーダル：種目追加/編集

- [x] フォーム：名前（必須/重複許可）+ タグ（複数）

- [x] 保存で add/updateExercise

- [x] モーダル：種目削除（ConfirmDialog）

- [x] モーダル：種目実施

- [x] 可変行（セット 追加/削除）

- [x] 各行：重量(kg)・回数・メモ

- [x] 保存時：
  - [x] addSessionWithSets
  - [x] XP 付与（セット/セッション/PR/継続）
  - [x] レベルアップ判定→トースト/振動
  - [x] 「保存成功」トースト

6-3. 記録タブ

- [x] 内部 Tabs：「MAX/直近」「履歴」

- [x] MAX/直近

- [x] タグ絞り込み

- [x] 各種目：MAX: {重量} (日付) / 直近: {重量} x{回数} (日時)

- [x] 履歴

- [x] 日付降順でグルーピング

- [x] 各日：種目 → セット一覧 (例: 60x10, 80x5)

6-4. カレンダー

- [x] 月表示（react-calendar）

- [x] 記録あり日にドット/色強調

- [x] 日付タップ → BottomSheet に当日内容（簡易の「履歴タブへ」リンク）

6-5. 分析（プレースホルダ）

- [x] 「Coming soon」表示（将来グラフスペースのダミー）

7. バックアップ/データ入出力（v0.1）

- [x] エクスポート（JSON）：rep:v1:db のスナップショットをダウンロード（バックアップキー rep:v1:backup:<ISO8601> 相当の命名で保存）

- [x] インポート（JSON）：ファイル読込→__version チェック→マイグレート→置換コミット

- [x] 失敗時のエラー表示/キャンセル導線（トーストでのエラーレポート等）

8. 非機能（MVP）

- [ ] パフォーマンス確認：初期リスト < 300ms、検索 < 150ms（簡易計測）

- [x] オフライン常時動作（全てローカル依存で完結）

- [x] アクセシビリティ：フォーカス移動・ラベル・タップ領域 48dp 相当（基礎対応済）

- [x] プライバシー記載（端末内のみ、権限最小）

9. テスト計画の実装

- [x] 単体（Vitest）
  - [x] requiredXp の境界値（n=1..10）
  - [x] PR 判定（重量/レップ）
  - [x] 継続日数計算（連続/途切れ/当日跨ぎ）
  - [x] XP 付与合算と重複防止
  - [x] レベルアップの多段上がり
  - [x] ストア（Zustand）
  - [x] addSessionWithSets の整合（session/set 数/日時）
  - [x] selectors（MAX/直近/履歴/日別グループ）
  - [x] UI（React Testing Library）- 一部カバレッジあり
  - [x] メイン：種目追加→一覧即反映
  - [x] 実施保存→履歴/MAX/直近へ反映
  - [x] タグ絞り込み/検索の反映

- [ ] E2E（Playwright） - 保留（環境での webserver 接続問題のため一時停止）

10. 受け入れ基準チェック（設計書 付録C 準拠）

- [x] 種目追加→一覧に即時反映される

- [x] 実施保存→履歴と MAX/直近 に正しく反映される

- [x] 実施で基礎XP、MAX更新でボーナスXPが加算される

- [x] 連続日数（streak）が正しくカウントされ XP に加算される

- [x] 必要XP超過でレベルが 1 上がり、トースト（と振動）が表示される

付録：実装メモ（開発中に参照する短文)

- [x] WorkoutSession.date は 日単位（YYYY-MM-DD）で扱い、streak 判定を簡潔に

- [x] xp_event の refId：

- [x] セット起因は setId、セッションボーナスは date を結合ID化

- [x] streak は date 単位で 1 つだけ記録

- [x] 「重複防止」チェックは 保存直前にクイック判定→記録→XP加算の順

- [x] カレンダードットは「当日の WorkoutSession 存在」で描画

- [x] 分析は プレースホルダのみ（グラフなし）