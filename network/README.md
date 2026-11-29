# 図解 ネットワーク

通信の仕組みを図で読み解き、ネットワークスペシャリスト試験の水準まで進む日本語の学習サイト。図解 Rust（`docs/rust`）の作りを複製し、確認問題（図解 LinuC の `:::q` を簡単にしたもの）を足した。

序と第 1〜21 章（通信の全体像、物理層と Ethernet、スイッチと VLAN、IPv4 アドレスとサブネット、IP の転送と ARP・ICMP、TCP と UDP、ルーティングプロトコルと OSPF、BGP とインターネットの経路、IPv6、DNS、DHCP と NAT、HTTP と Web の配信、メール、TLS と PKI、VPN、ネットワークセキュリティ、無線 LAN、冗長化と負荷分散、QoS と音声・映像、運用・監視とクラウドのネットワーク、午後問題の読み方）と付録（早見表と用語集）で全部そろった。章立ては `src/build.mjs` の `PLAN`。原稿のない章を目次とトップページに「準備中」と出す仕組みは、`build.mjs` に残してある。

## 読む

`site/index.html` を file:// で開く。サーバも外部の読み込み（フォント、CDN）も要らない。

## 編集・ビルド

```console
$ cd docs/network
$ node src/build.mjs
built 23/23 chapters, 150 figures, 124 questions → site/
```

編集するのは `src/` だけ。`site/` は生成物（ビルドのたびに作り直す）。

| ファイル | 役割 |
| --- | --- |
| `src/build.mjs` | 原稿を HTML にする。章立て `PLAN`、確認問題の `qBlock`、トップページ |
| `src/chapters/chNN.md` | 原稿。`PLAN` にある章で、ファイルがあるものだけが公開される（付録は `appendix.md`） |
| `src/lib/diagrams.mjs` | SVG 図エンジン（図解 Rust と同じ） |
| `src/assets/style.css` | 見た目。層ごとの色は `--stack-*`（Ethernet）、`--heap-*`（IP）、`--static-*`（TCP）、`--app-*`（アプリ） |
| `src/assets/app.js` | テーマ、読了、検索、目次の現在位置 |
| `src/assets/quiz.js` | 確認問題の答え合わせと記録 |
| `src/assets/nvim-nav.js` | Neovim 風のキー操作（`.claude/skills/nvim-nav` の原本と同じもの） |

localStorage のキーの接頭辞は `zn-`。

## 原稿の記法

図解 Rust と同じ（スキル zukai-site の `references/notation.md`）。足したもの：

- 図の色の名前：`layout` のセルと `graph` のノードに `eth`、`ip`、`tcp`、`app`（層の色）、`layout` のセルに `chg`（書き換わった所）、`wire`（線の上だけの部分）
- コールアウト `:::exam 見出し`（試験では）と `:::hist`（歴史）
- 確認問題：

````
:::q single 見出し          ← single（1 つ選ぶ）/ multi（すべて選ぶ）/ fill（入力）
問題文
- [ ] まちがいの選択肢
- [x] 正解の選択肢
= 入力の正解               ← fill。何行でも。全角数字、空白、カンマ、末尾の「バイト」「B」は無視して比べる。答えが数字だけなら数字のキーボード、アドレスなどは文字のキーボードを出す
:::why
解説
:::
:::
````

ID は `chNN-n`（章の中の通し番号）で自動的に付く。記録は localStorage の `zn-ans`。

## 検査

スクラッチパッドに置いた playwright のスクリプトで確かめた（サイトの中には入れていない）。

- 確認問題：模範解答が正解、典型的な誤答（MTU をそのまま答える、Ethernet ヘッダや FCS まで引く、オフセットをバイト数のまま答える、など）が不正解になること。計算問題の模範解答は、別のスクリプトで計算し直した値と一致することも確かめる。画面での答え合わせ、未入力、もう一度、再読み込み後の「前回」
- 本文の数値（ヘッダ長、タイマー、状態名、属性の選ぶ順、レコード型、ポートなど）：第 6 章からは、書く前に RFC の原文（rfc-editor.org）や IANA の登録簿、機器メーカーの文書で確かめた。確かめられない値は書かないか「実装や機器で違う」と書く。第 1〜5 章は書いた後に同じ方法で照合し、条件の足りなかった 9 か所に条件を書き足し、確かめられなかった 1 か所の書き方を弱めた（macOS の TTL の既定値と traceroute の既定のプロトコルは、macOS 26.3 の `sysctl` と `man traceroute` で確かめた）。第 14〜17 章は、RFC のほかに CA/Browser Forum の Baseline Requirements（証明書の有効期間）、総務省の情報通信審議会の資料（無線 LAN の周波数帯・DFS の時間）、Wi-Fi Alliance の WPA3 Specification で確かめた。第 18〜21 章は、RFC と IANA の登録簿のほかに、Linux カーネルの bonding の文書（LACP の間隔）、AWS の VPC の文書（サブネットの予約、セキュリティグループとネットワーク ACL）、IPA の試験のページと試験要綱 Ver.5.6（科目の形・時間・基準点）で確かめた。付録の値は本文から集め、各行の値が右の列の章の本文にあることをスクリプトで照合した
- RFC の廃止：本文で引いた RFC の番号は、すべて rfc-editor.org の rfc-index.txt と突き合わせた（2026-11-28）。置き換えられていたもの（RFC 8446 → 9846、8415 → 9915 など）は新しい番号で書き、古い番号は「置き換えた」として併記した
- 画面：ライト / ダーク、幅 1440 と 390 で横スクロールなし、ページのエラー 0 件
- nvim-nav：スキルの `scripts/verify.mjs` が全部 PASS

## クレジット

見た目は unslop（https://github.com/heydamir/unslop, Damir Sokolovsky, CC BY 4.0）のチェックリストに沿って調整した。
