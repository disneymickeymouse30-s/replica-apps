# Recon map: スーパーマリオ ラン (iOS / Android)

Scope: ワンタップのオートランアクション（ワールドツアー相当）とカラーコインのやり込み。対戦・街づくり・短時間モードは調査済みだが後続フェーズ。Webで1ワールド4コース+色コインに決定
For: 未定（利用者に確認が必要）
Date: 2026-12-22

公開情報のみで作成。アプリは実際に操作していない。画面の並び、状態、タップ数のうち出典がないものは「推定」と書いた。
任天堂の画像を含むため、参考スクリーンショットは保存していない。

## Sources

| # | source | URL | notes |
| --- | --- | --- | --- |
| 1 | 公式サイト（日本語） | https://supermariorun.com/ja/index.html | 全文を確認。モード、キャラクター、新要素 |
| 2 | App Store（日本） | https://apps.apple.com/jp/app/id1145275343 | 全文を確認。価格、要件、無料と購入の差、更新 |
| 3 | Google Play（日本） | https://play.google.com/store/apps/details?id=com.nintendo.zara&hl=ja&gl=JP | 評価、DL数、更新日 |
| 4 | Super Mario Wiki | https://www.mariowiki.com/Super_Mario_Run | ファン運営。ルール詳細の主な出典。公式ではない |
| 5 | Wikipedia（英語） | https://en.wikipedia.org/wiki/Super_Mario_Run | 開発、更新の経緯 |
| 6 | 利用規約（米国） | https://en-americas-support.nintendo.com/app/answers/detail/a_id/48069 | 検索結果の要約のみ。原文は未読 |
| 7 | 公式FAQ | https://faq.supermariorun.com/hc/ | 検索結果の要約のみ。本文はボット確認（403）で読めず、回避はしていない |
| 8 | 2026年のイベント記事 | https://www.nintendolife.com/news/2026/04/super-mario-run-celebrates-the-super-mario-galaxy-movie-with-a-new-event | 検索結果の要約のみ |

## Facts (2026-12-22 時点)

- 無料でDL、アプリ内購入は「全6ワールド」¥1,200 の1種類のみ表示 [2]
- iOS / iPadOS 15.0以降、636.4 MB、日本語ほか10言語 [2]。Androidは6.0以降だが、2026年秋の更新後は7.1未満でDLと更新が不可になると案内 [7]（検索要約）
- インターネット接続が必要 [2][3]
- App Store 3.2（2.9万件）、Google Play 3.5（167万件）、1億+ DL [2][3]
- 最新版は 3.4.3（9月24日）[2]。Google Play の最終更新は 2026/09/14 [3]
- 初出は iOS 2016-12-15、Android 2017-03-22。Unity製 [4][5]
- 2026年もイベントを継続（Wonder、ギャラクシームービー連動）[8]

### 公式サイトの構成 [1]

ヒーロー（ストアへのリンク、紹介映像） → リミックス10 → ワールド★ → デイジー → ヘッドフォンマリオ →
「スーパーマリオ ランって？」（片手操作、3つのあそび、キャラクター） → ストアへのリンク → フッター（配信国一覧、よくある質問、プライバシーポリシー）。
3つのあそびはモーダルで詳細を表示。言語選択は14種類。

### 無料と購入 [2]

| 項目 | 無料 | 購入後 |
| --- | --- | --- |
| ワールドツアー | 1-1〜1-4 | 全コース |
| キノピオラリー | 平原のみ | 7種類 |
| リミックス10 | 待ち時間あり | 待ち時間なし |
| キャラクター | 一部 | ピーチ、ルイージ、ヨッシー、キノピコなども解放可能 |
| 王国づくり | 一部 | 建物が増え、レインボーロードで拡張 |

## Core loop

片手のタップだけで走り続けるキャラクターのジャンプを操り、短いコースでコインを集め、より難しい色のコインを狙って同じコースを繰り返し遊ぶ。

コインは王国づくりの通貨、ラリーチケットは対戦とリミックス10の入場券になり、4モードがつながる。

## Mechanics [4]

- 自動で右へ走る。短いタップで低いジャンプ、長押しで高いジャンプ
- 低い段差と小さい敵は自動で乗り越える。その最中のタップで派生ジャンプ
- 空中タップでスピン（滞空）、壁に触れてタップで壁キック、左スワイプ長押しで空中減速
- ポーズブロック上では走りと時間が止まる。矢印ブロックは特殊ジャンプ
- 被弾や落下で泡に入り、コインを5枚失って後方へ戻る。タップで復帰。ツアーは開始時2個、手動使用も可。ゼロで失敗
- 制限時間は通常60〜90秒、上限99秒。時間ブロックで延長
- カラーコインは各コース5枚。ピンク → パープル → ブラックの順に、1回の走行で5枚揃えると次の色が解放
- イージーモードは泡と時間が無制限。ただしコインと記録は残らない
- 環境差: お化け屋敷は画面ループとドア、塔は上方向へ進行
- ワールドツアーは6ワールド24コース [1]。最終コースはボス戦

## Screens

IDは調査用。操作して確認したものではないため、部品と状態は出典からの再構成。

| ID | screen | route / how to reach | purpose | key components | states seen |
| --- | --- | --- | --- | --- | --- |
| S01 | チュートリアル | 初回起動 | 操作を覚える | ジャンプ量ゲージ | 初回、再プレイ |
| S02 | 王国（メインメニュー） | 起動後 | 各モードの入口 | モードボタン、通貨、建物 | 初期、発展後。通信エラーは推定 |
| S03 | ワールド/コース選択 | S02 | コースと狙う色を選ぶ | コースカード、コイン進捗、イージー切替 | 未解放、解放、クリア済、要購入 |
| S04 | キャラクター選択 | S03、S08 | 使用キャラを選ぶ | キャラカード | 未解放、選択中 |
| S05 | プレイ画面 | S03 | コースを走る | 時間、コイン、泡、一時停止 | 通常、強化、無敵、泡 |
| S06 | 失敗画面 | S05 | やり直しか終了 | 再挑戦、イージー、戻る | 時間切れ、泡切れ |
| S07 | 結果画面 | S05 | 成績と報酬 | コイン合計、色コイン、倒した敵 | 通常、色コンプリート、記録更新 |
| S08 | ラリー相手選択 | S02 | 5人から相手を選ぶ | 相手カード、環境、チケット数 | 通常、チケット不足 |
| S09 | ラリー中 | S08 | 1分間のゴースト対戦 | ゴースト、ラッシュゲージ、時間 | 通常、コインラッシュ |
| S10 | ラリー結果 | S09 | 勝敗と増減 | 両者のコイン、応援数、再戦 | 勝ち、負け |
| S11 | リミックス10 マップ | S02 | エリア進行 | マス、入場、待ち時間 | 開始可、待機中、チケット不足 |
| S12 | リミックス10 プレイ/幕間 | S11 | 短い10コースを連続で走る | 10個の進捗、メダル | 成功、失敗（次へ進む） |
| S13 | ボーナスゲーム | S12 | 王国アイテムを得る | ブロック、レア度 | 通常、スーパー |
| S14 | ショップ | S02 | コインで交換 | 3タブ、条件表示 | 購入可、コイン不足、住民不足 |
| S15 | 建設モード | S02 | 配置、移動、撤去 | マス目、アイテム一覧 | 配置可、障害物あり |
| S16 | フレンド/記録 | S02 | 友達と成績 | 一覧、プレイ記録、王国訪問 | 0人、一覧、未連携 |
| S17 | 購入画面 | S03の鍵付きコース等 | 全編を解放 | 価格、内容、復元 | 未購入、購入済。処理中と失敗は推定 |
| S18 | メニュー/アカウント | S02 | 連携、復元、設定 | 連携、購入復元 | 未連携、連携済。設定項目は未確認 |
| S19 | プレゼントBOX/ミッション | S02 | 報酬を受け取る | 一覧、受取 | 空（推定）、受取可 |

## Flows

タップ数はプレイ中の操作を除いた推定値。実機で要計測。

```
F01 コースを1つクリアする
    S02 -> S03 -> S05 -> S07
    happy path clicks: 3（推定）
    edge: 時間切れ、泡切れ、通信断

F02 失敗してやり直す
    S05 -> S06 -> S05
    happy path clicks: 1（推定）
    edge: イージーに切替（コインは残らない）

F03 カラーコインを揃えて次の色を解放する
    S03 -> S05 -> S07 -> S03
    happy path clicks: 3（推定）
    edge: 4枚で終了、一度取った後に手動の泡で戻る

F04 全編を購入する
    S03 -> S17 -> OSの購入画面 -> S03
    happy path clicks: 3（推定）
    edge: 取消、失敗、復元、別OSには引き継げない

F05 ゴーストと対戦する
    S02 -> S08 -> S09 -> S10
    happy path clicks: 3（推定）
    edge: チケット不足、途中離脱で減点、負けて再戦

F06 リミックス10を1周する
    S02 -> S11 -> S12 x10 -> S13 -> S11
    happy path clicks: 3（推定）
    edge: 待ち時間、途中失敗でも続行、ボスで負けると周回やり直し

F07 建物を買って置く
    S02 -> S14 -> S15 -> S02
    happy path clicks: 5（推定）
    edge: コイン不足、住民不足、置き場所なし

F08 端末を変えて続きを遊ぶ
    S18 -> アカウント連携 -> S02
    happy path clicks: 3（推定）
    edge: 同時に使えるのは1台、購入情報は引き継がれない
```

## Components

| component | variants | states | used on |
| --- | --- | --- | --- |
| Button | 主、副、アイコン | 通常、押下、無効、処理中 | 全画面 |
| 通貨カウンター | コイン、チケット、メダル、住民 | 通常、増加、不足 | S02 S07-S14 |
| コースカード | 通常、特別 | 未解放、解放、クリア済、要購入 | S03 |
| 色コイン進捗 | 3色 x 5枚 | 空、一部、完了、未解放 | S03 S05 S07 |
| プレイHUD | ツアー、ラリー、リミックス | 通常、残りわずか | S05 S09 S12 |
| ラッシュゲージ | - | 空、増加、発動 | S09 |
| 相手カード | - | 通常、選択 | S08 |
| ショップ項目 | 装飾、建物、特別 | 購入可、不足、所持 | S14 |
| 配置マス | 草地、土（1x1 1x2 2x2） | 空、使用、障害物、選択 | S15 |
| 待ち時間表示 | - | 待機、完了 | S02 S11 |
| モーダル | 確認、購入、報酬、エラー | 開、処理中 | 全画面 |

## Inferred data model

```
Player          id, display_name, coins, tickets, full_unlock, account_id, tutorial_done
                evidence: S02 S17 S18 [2][4]
                confidence: high
World           id, order, requires_purchase
                evidence: S03 [1][2]
                confidence: high
Course          id, world_id, order, environment, time_limit, boss, unlock_rule, layout(json)
                evidence: S03 [4]
                confidence: high（layoutの形式は guess）
CourseProgress  player_id, course_id, cleared, best_coins, pink_done, purple_done, black_done
                evidence: S03 S07 [4]
                confidence: high
Run             id, player_id, mode, course_id, character_id, coins, cheers, result, input_log, created_at
                evidence: S07 S10 [4]
                confidence: medium（input_logでのゴースト再生は guess）
Character       id, ability, unlock_rule
                evidence: S04 [2][4]
                confidence: high
PlayerCharacter player_id, character_id, unlocked_at
                evidence: S04 [4]
                confidence: high
RallyMatch      id, player_id, opponent_run_id, player_run_id, won, residents_delta
                evidence: S08 S10 [4]
                confidence: medium
ResidentCount   player_id, colour, current, peak
                evidence: S14 解放条件は過去最大値で判定 [4]
                confidence: high
Item            id, kind, size, rarity, price, unlock_rule
                evidence: S13 S14 [4]
                confidence: high
PlacedItem      player_id, item_id, area, x, y, ready_at
                evidence: S15 [4]
                confidence: medium
RemixProgress   player_id, area, position, medals, next_play_at
                evidence: S11 [4]
                confidence: medium
Purchase        id, player_id, store, product, receipt, status
                evidence: S17 [2]
                confidence: medium
Friendship      player_id, friend_id, status
                evidence: S16 [4]
                confidence: high
Event           id, kind, starts_at, ends_at, rules(json)
                evidence: [4][8]
                confidence: medium
```

Relationships: World 1-n Course、Player n-n Course（CourseProgress）、Player 1-n Run、RallyMatch n-1 Run（相手）、Player n-n Character、Player 1-n PlacedItem、Player n-n Player（Friendship）

## Feature matrix

See `features.csv`. Must: 14, should: 14, could: 13, skip: 5（skipは他の3つに含めない）.

## Out of scope (cannot or should not be cloned)

- マリオ、クッパ、キノピオなどのキャラクター、名称、ロゴ、絵、音楽、効果音、声。任天堂の権利物なので、オリジナルに置き換える
- 24コースなどの実際の配置、コース名、ストーリー。遊びの型だけを参考にし、コースは新規に作る
- ニンテンドーアカウント、マイニンテンドー、任天堂作品との連動イベント
- 既存プレイヤーとゴーストデータ。代わりに自分の記録やボットから始める
- アプリの解析。米国版の規約はリバースエンジニアリング、複製、改変を禁止 [6]。競合製品を直接禁じる文言は見つかっていないが、原文と日本版は未読
- 任天堂は特許も保有するため、販売する場合は公開前に専門家へ確認する

## Open questions

- 公式FAQの内容: 設定項目、オフライン時の挙動、機種変更と購入復元の公式な説明（ブラウザで人が読む必要あり）
- 実機の画面遷移、タップ数、空状態とエラー表示
- 作る相手（プラットフォームはWeb、範囲は1ワールド4コース+色コインに決定済み）

## Size

Screens 19, flows 8, entities 15. Hard parts: ジャンプの手触りと自動動作、コース設計の量、ゴースト対戦の同期と不正対策。
Size: 全体は XL（範囲を絞る）。推奨の最初の範囲（1ワールド4コース、S03 S05 S06 S07、カラーコイン）は M。
