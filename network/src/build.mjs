// 図解 ネットワーク — 静的サイトビルド
// 原稿: src/chapters/*.md（軽量マークダウン + 図フェンス + 確認問題） → site/*.html
// 章立ては PLAN。原稿（chNN.md）がまだ無い章は「準備中」として目次に出す
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { highlight, esc } from './lib/highlight.mjs';
import { renderFig } from './lib/diagrams.mjs';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, '..', 'site');
const CH_DIR = path.join(ROOT, 'chapters');
const BRAND = '図解 ネットワーク';
const PREFIX = 'zn-';

// ---------------------------------------------------------------- 章立て（ネットワークスペシャリスト試験までの全体）
const PLAN = [
  { part: 'はじめに', num: '0', short: 'この本の歩き方', title: 'この本の歩き方', lead: '読む順番と、ネットワークスペシャリスト試験までの道のり。', time: '10 分' },
  { part: '通信の基礎', num: '1', short: '通信の全体像', title: '通信の全体像', lead: 'ブラウザで URL を開いてから画面が出るまでを、階層モデルとカプセル化で一通りたどる。', time: '70 分' },
  { part: '通信の基礎', num: '2', short: '物理層と Ethernet', title: '物理層と Ethernet', lead: 'ケーブルと光、MAC アドレス、フレームの形、全二重とオートネゴシエーション。', time: '60 分' },
  { part: '通信の基礎', num: '3', short: 'スイッチと VLAN', title: 'スイッチと VLAN', lead: 'MAC アドレスの学習、IEEE 802.1Q のタグ、ループを防ぐ STP。', time: '70 分' },
  { part: 'IP とルーティング', num: '4', short: 'IPv4 アドレス', title: 'IPv4 アドレスとサブネット', lead: 'CIDR、サブネットの計算、プライベートアドレス。試験の計算問題の土台。', time: '70 分' },
  { part: 'IP とルーティング', num: '5', short: 'IP の転送', title: 'IP の転送と ARP・ICMP', lead: 'ルーティングテーブルの最長一致、ARP の解決、ping と traceroute の中身。', time: '70 分' },
  { part: 'IP とルーティング', num: '6', short: 'TCP と UDP', title: 'TCP と UDP', lead: '再送、ウィンドウ、輻輳制御。UDP を選ぶ理由。', time: '90 分' },
  { part: 'IP とルーティング', num: '7', short: 'OSPF', title: 'ルーティングプロトコルと OSPF', lead: '静的経路と動的経路、リンクステートの考え方、エリア設計。', time: '80 分' },
  { part: 'IP とルーティング', num: '8', short: 'BGP', title: 'BGP とインターネットの経路', lead: 'AS と経路の選び方、属性、マルチホーム。', time: '80 分' },
  { part: 'IP とルーティング', num: '9', short: 'IPv6', title: 'IPv6', lead: 'アドレスの形、近隣探索、SLAAC と DHCPv6、IPv4 との共存。', time: '70 分' },
  { part: 'アプリケーションとサービス', num: '10', short: 'DNS', title: 'DNS', lead: '再帰と反復の問い合わせ、ゾーンとレコード、キャッシュ、DNSSEC。', time: '80 分' },
  { part: 'アプリケーションとサービス', num: '11', short: 'DHCP と NAT', title: 'DHCP と NAT', lead: 'アドレスを配る仕組みと、アドレスを書き換える仕組み。', time: '60 分' },
  { part: 'アプリケーションとサービス', num: '12', short: 'HTTP と Web', title: 'HTTP と Web の配信', lead: 'HTTP/1.1・HTTP/2・HTTP/3、プロキシ、CDN、ロードバランサ。', time: '80 分' },
  { part: 'アプリケーションとサービス', num: '13', short: 'メール', title: 'メール', lead: 'SMTP の配送、SPF・DKIM・DMARC による送信ドメイン認証。', time: '60 分' },
  { part: 'セキュリティ', num: '14', short: 'TLS と PKI', title: 'TLS と PKI', lead: 'ハンドシェイク、証明書の検証の連鎖、鍵交換。', time: '80 分' },
  { part: 'セキュリティ', num: '15', short: 'VPN', title: 'VPN', lead: 'IPsec（IKE、ESP、トンネルモード）と SSL-VPN、拠点間とリモートアクセス。', time: '80 分' },
  { part: 'セキュリティ', num: '16', short: 'ネットワークセキュリティ', title: 'ネットワークセキュリティ', lead: 'ファイアウォール、IDS/IPS、IEEE 802.1X と RADIUS、DMZ の設計。', time: '80 分' },
  { part: 'セキュリティ', num: '17', short: '無線 LAN', title: '無線 LAN', lead: 'IEEE 802.11 の規格、チャネル設計、WPA3 と認証。', time: '70 分' },
  { part: '設計と運用', num: '18', short: '冗長化と負荷分散', title: '冗長化と負荷分散', lead: 'VRRP、リンクアグリゲーション、負荷分散装置、障害時の切り替え。', time: '80 分' },
  { part: '設計と運用', num: '19', short: 'QoS と音声', title: 'QoS と音声・映像', lead: '優先制御と帯域制御、SIP と RTP。', time: '60 分' },
  { part: '設計と運用', num: '20', short: '運用とクラウド', title: '運用・監視とクラウドのネットワーク', lead: 'SNMP、syslog、フローの監視、VPC とオーバーレイ、SDN。', time: '80 分' },
  { part: '試験', num: '21', short: '午後問題の読み方', title: 'ネットワークスペシャリスト試験の午後問題を読む', lead: '長い事例文から構成図を起こし、設問に答える練習。', time: '120 分' },
  { part: '付録', num: 'A', short: '早見表と用語集', title: '早見表と用語集', lead: 'ヘッダの形、よく使うポート番号、用語の索引。', time: '必要なときに', appendix: true },
];

// ---------------------------------------------------------------- inline
function inline(s) {
  const codes = [];
  s = s.replace(/`([^`\n]+)`/g, (_, c) => {
    codes.push(`<code>${esc(c)}</code>`);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = s
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${t}</a>`)
    .replace(/\[\[([^\]]+)\]\]/g, '<kbd>$1</kbd>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => codes[+i]);
}

// ---------------------------------------------------------------- block parser
function parseInfo(info) {
  const out = { flags: new Set(), attrs: {} };
  const re = /(\w+)="([^"]*)"|(\S+)/g;
  let m;
  while ((m = re.exec(info))) {
    if (m[1]) out.attrs[m[1]] = m[2];
    else out.flags.add(m[3]);
  }
  return out;
}

function codeBlock(lang, info, body) {
  const { attrs } = parseInfo(info);
  const label = { console: 'ターミナル', text: '', http: 'HTTP', conf: '設定' }[lang] ?? lang;
  const file = attrs.file ? `<span class="code-file">${esc(attrs.file)}</span>` : `<span class="code-file is-lang">${label}</span>`;
  const hl = highlight(body, lang === 'console' ? 'console' : 'text');
  const cls = `code ${lang === 'console' ? 'is-console' : ''}`;
  return `<div class="${cls}"><div class="code-h">${file}<button type="button" class="copy" aria-label="コードをコピー">コピー</button></div><pre><code>${hl}</code></pre></div>`;
}

// ---------------------------------------------------------------- 確認問題（:::q 形 見出し）
//   :::q single 見出し          single（1 つ選ぶ）/ multi（複数選ぶ）/ fill（入力）
//   問題文
//   - [ ] まちがいの選択肢
//   - [x] 正解の選択肢
//   = 入力の正解（fill。何行でも。どれか 1 つに合えば正解）
//   :::why
//   解説
//   :::
//   :::
// ID は chNN-n（章の中の通し番号）で自動的に付く
const QBANK = [];
function qBlock(title, body, ctx) {
  const [type0, ...rest] = title.trim().split(/\s+/);
  const type = ['single', 'multi', 'fill'].includes(type0) ? type0 : 'single';
  const head = ['single', 'multi', 'fill'].includes(type0) ? rest.join(' ') : title.trim();
  ctx.q = (ctx.q || 0) + 1;
  const id = `${ctx.slug}-${ctx.q}`;
  const stem = [], choices = [], ans = [], fill = [], why = [];
  let inWhy = false, depth = 0, inCode = false;
  for (const l of body) {
    if (inWhy) {
      if (/^:::\w/.test(l)) depth++;
      if (/^:::\s*$/.test(l)) { if (!depth) { inWhy = false; continue; } depth--; }
      why.push(l); continue;
    }
    if (l.startsWith('```')) inCode = !inCode;
    if (!inCode && /^:::why\s*$/.test(l)) { inWhy = true; depth = 0; continue; }
    const cm = !inCode && l.match(/^- \[( |x)\] (.*)$/);
    if (cm) { if (cm[1] === 'x') ans.push(choices.length); choices.push(inline(cm[2])); continue; }
    const fm = !inCode && l.match(/^= (.*)$/);
    if (fm) { fill.push(fm[1].trim()); continue; }
    stem.push(l);
  }
  if (type === 'fill' ? !fill.length : choices.length < 2 || !ans.length) throw new Error(`${ctx.file}: ${id} の選択肢か正解がない`);
  if (type === 'single' && ans.length !== 1) throw new Error(`${ctx.file}: ${id} は single なのに正解が ${ans.length} 個`);
  if (!why.length) throw new Error(`${ctx.file}: ${id} に解説（:::why）がない`);
  const q = { id, type, choices, ans, fill, why: parseBlocks(why, ctx) };
  QBANK.push(q);
  const inputs = type === 'fill'
    ? `<div class="lq-fill"><input class="lq-in" type="text" inputmode="${fill.every((a) => /^\d+$/.test(a)) ? 'numeric' : 'text'}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="問 ${ctx.q} の答え"></div>`
    : `<ol class="lq-cs">${choices.map((c, k) => `<li><label class="lq-ch"><input class="lq-c" type="${type === 'multi' ? 'checkbox' : 'radio'}" name="${id}" value="${k}"><span class="lq-mk">${'ABCDEFGH'[k]}</span><span class="lq-ct">${c}</span></label></li>`).join('')}</ol>`;
  return `<section class="lq" data-qid="${id}" id="q-${id}"><div class="lq-h"><span class="lq-no">問 ${ctx.q}</span>${head ? `<h3 class="lq-t">${inline(head)}</h3>` : ''}${type === 'multi' ? '<span class="lq-kind">すべて選ぶ</span>' : type === 'fill' ? `<span class="lq-kind">${fill.every((a) => /^\d+$/.test(a)) ? '数値を入力' : '入力'}</span>` : ''}<span class="lq-st"></span></div><div class="lq-stem">${parseBlocks(stem, ctx)}</div>${inputs}<div class="lq-act"><button type="button" class="btn primary lq-go">答え合わせ</button></div><div class="lq-res" hidden aria-live="polite"></div></section>`;
}

const CALLOUT_LABEL = { note: 'メモ', tip: 'コツ', warn: '注意', deep: '深掘り', key: '要点', hist: '歴史', exam: '試験では' };

function parseBlocks(lines, ctx) {
  let html = '';
  let i = 0;
  const isBlockStart = (l) => /^(```|:::|#{2,4} |\||- |\d+\. |<|> )/.test(l);
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }

    // フェンス
    if (line.startsWith('```')) {
      const info = line.slice(3).trim();
      const body = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) body.push(lines[i++]);
      i++;
      const [lang, ...rest] = info.split(/\s+/);
      if (lang === 'fig') {
        const [type, ...cap] = rest;
        let spec;
        try {
          spec = new Function(`return (${body.join('\n')})`)();
        } catch (e) {
          throw new Error(`${ctx.file}: fig parse error near "${cap.join(' ')}": ${e.message}`);
        }
        ctx.fig++;
        html += renderFig(type, spec, inline(cap.join(' ')), `${ctx.num}-${ctx.fig}`);
      } else {
        html += codeBlock(lang || 'text', rest.join(' '), body.join('\n'));
      }
      continue;
    }

    // コールアウト
    if (line.startsWith(':::')) {
      const m = line.match(/^:::(\w+)\s*(.*)$/);
      const type = m[1], title = m[2];
      const body = [];
      let depth = 1;
      i++;
      while (i < lines.length) {
        const l = lines[i];
        if (/^:::\w/.test(l)) depth++;
        else if (/^:::\s*$/.test(l)) { depth--; if (!depth) break; }
        body.push(l);
        i++;
      }
      i++;
      if (type === 'q') { html += qBlock(title, body, ctx); continue; }
      const inner = parseBlocks(body, ctx);
      if (type === 'deep') {
        html += `<details class="deep"><summary><span class="deep-k">深掘り</span>${inline(title)}</summary><div class="deep-b">${inner}</div></details>`;
      } else if (type === 'cols') {
        html += `<div class="cols">${inner}</div>`;
      } else if (type === 'col') {
        html += `<div class="col">${title ? `<div class="col-h">${inline(title)}</div>` : ''}${inner}</div>`;
      } else if (type === 'try') {
        html += `<aside class="try"><div class="try-h">やってみよう${title ? `<span>${inline(title)}</span>` : ''}</div>${inner}</aside>`;
      } else {
        html += `<aside class="callout is-${type}"><div class="callout-h">${CALLOUT_LABEL[type] || type}${title ? `<span>${inline(title)}</span>` : ''}</div>${inner}</aside>`;
      }
      continue;
    }

    // 見出し
    const hm = line.match(/^(#{2,4}) (.+?)(?:\s*\{#([\w-]+)\})?\s*$/);
    if (hm) {
      const lv = hm[1].length;
      const id = hm[3] || `s-${ctx.secs.length + ctx.subs + 1}`;
      if (lv === 2) {
        ctx.secs.push({ id, title: hm[2] });
        ctx.subs = 0;
        const no = `${ctx.num}.${ctx.secs.length}`;
        html += `<h2 id="${id}" data-sec="${ctx.slug}#${id}"><span class="h-no">${ctx.numLabel ? no : ''}</span>${inline(hm[2])}<button type="button" class="done-btn" data-key="${ctx.slug}#${id}" aria-pressed="false" title="読了にする"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7"/></svg><span>読了</span></button></h2>`;
      } else {
        ctx.subs++;
        const sid = hm[3] || `${ctx.secs.length ? ctx.secs[ctx.secs.length - 1].id : 'top'}-${ctx.subs}`;
        if (lv === 3) ctx.secs.length && (ctx.secs[ctx.secs.length - 1].subs ||= []).push({ id: sid, title: hm[2] });
        html += `<h${lv} id="${sid}">${inline(hm[2])}</h${lv}>`;
      }
      i++;
      continue;
    }

    // 表
    if (line.startsWith('|')) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith('|')) rows.push(lines[i++]);
      const cells = (r) => r.replace(/^\||\|\s*$/g, '').split(/(?<!\\)\|/).map((c) => inline(c.trim().replace(/\\\|/g, '|')));
      const head = cells(rows[0]);
      const bodyRows = rows.slice(2).map(cells);
      html += `<div class="table"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${bodyRows
        .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
        .join('')}</tbody></table></div>`;
      continue;
    }

    // リスト
    const lm = line.match(/^(- |\d+\. )/);
    if (lm) {
      const ordered = lm[1] !== '- ';
      const items = [];
      while (i < lines.length && (/^(- |\d+\. )/.test(lines[i]) || (/^ {2,}\S/.test(lines[i]) && items.length))) {
        if (/^(- |\d+\. )/.test(lines[i])) items.push(lines[i].replace(/^(- |\d+\. )/, ''));
        else items[items.length - 1] += ' ' + lines[i].trim();
        i++;
      }
      const tag = ordered ? 'ol' : 'ul';
      html += `<${tag}>${items.map((t) => `<li>${inline(t)}</li>`).join('')}</${tag}>`;
      continue;
    }

    // 生 HTML
    if (line.startsWith('<')) {
      const body = [];
      while (i < lines.length && lines[i].trim()) body.push(lines[i++]);
      html += body.join('\n');
      continue;
    }

    // 引用
    if (line.startsWith('> ')) {
      const body = [];
      while (i < lines.length && lines[i].startsWith('> ')) body.push(lines[i++].slice(2));
      html += `<blockquote>${inline(body.join(' '))}</blockquote>`;
      continue;
    }

    // 段落
    const para = [];
    while (i < lines.length && lines[i].trim() && !(para.length && isBlockStart(lines[i]))) para.push(lines[i++]);
    html += `<p>${inline(para.join(''))}</p>`;
  }
  return html;
}

// ---------------------------------------------------------------- 章の読み込み
function loadChapter(file) {
  const raw = fs.readFileSync(path.join(CH_DIR, file), 'utf8');
  const fm = raw.match(/^---\n([\s\S]*?)\n---\n/);
  const meta = {};
  fm[1].split('\n').forEach((l) => {
    const m = l.match(/^(\w+):\s*(.*)$/);
    if (m) meta[m[1]] = m[2];
  });
  const slug = file.replace(/\.md$/, '');
  const ctx = { file, num: meta.num, numLabel: meta.numbered !== 'false', slug, secs: [], subs: 0, fig: 0, q: 0 };
  const body = parseBlocks(raw.slice(fm[0].length).split('\n'), ctx);
  return { ...meta, slug, body, secs: ctx.secs, figs: ctx.fig, qs: ctx.q };
}

const slugOf = (p) => (p.appendix ? 'appendix' : `ch${String(p.num).padStart(2, '0')}`);
const written = Object.fromEntries(fs.readdirSync(CH_DIR).filter((f) => f.endsWith('.md')).sort((a, b) => a.includes('-') - b.includes('-') || a.localeCompare(b)).map((f) => [f.replace(/\.md$/, ''), loadChapter(f)]));
const all = PLAN.map((p) => {
  const slug = slugOf(p);
  const w = written[slug];
  return w ? { ...p, ...w, part: p.part, appendix: p.appendix, ready: true } : { ...p, slug, secs: [], figs: 0, qs: 0, ready: false };
});
const chapters = all.filter((c) => c.ready);

// ---------------------------------------------------------------- テンプレート
const ICON = {
  sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.1A8.5 8.5 0 0 1 9.9 3.5a8.5 8.5 0 1 0 10.6 10.6z"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  left: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg>',
  right: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>',
};

// 重なったヘッダ（カプセル化）を表す印
const MARK = `<svg class="mark" viewBox="0 0 24 24" aria-hidden="true"><rect x="1" y="1" width="22" height="22" rx="6"/><path d="M6 7.5h12M8 12h8M10 16.5h4"/></svg>`;

const chLabel = (c) => (c.num === '0' ? '序' : c.appendix ? '付録' : `${c.num}章`);
const navNo = (c) => (c.num === '0' ? '序' : c.appendix ? 'A' : c.num);

function sidebar(active) {
  let html = '<nav class="side-nav" aria-label="目次">';
  let part = '';
  for (const c of all) {
    if (c.part !== part) { part = c.part; html += `<div class="nav-part">${esc(part)}</div>`; }
    if (!c.ready) {
      html += `<div class="nav-ch is-plan"><span class="nav-c" aria-disabled="true"><span class="nav-no">${navNo(c)}</span><span class="nav-t">${esc(c.short)}</span><span class="nav-plan">準備中</span></span></div>`;
      continue;
    }
    const on = c.slug === active;
    html += `<div class="nav-ch${on ? ' is-open' : ''}"><a class="nav-c${on ? ' is-active' : ''}" href="${c.slug}.html"><span class="nav-no">${navNo(c)}</span><span class="nav-t">${esc(c.short || c.title)}</span><span class="nav-prog" data-ch="${c.slug}" data-total="${c.secs.length}"></span></a>${
      on
        ? `<ul class="nav-secs">${c.secs
            .map((s, i) => `<li><a href="#${s.id}" data-key="${c.slug}#${s.id}"><span class="nav-sno">${c.numbered === 'false' ? '' : `${c.num}.${i + 1}`}</span><span>${inline(s.title)}</span></a></li>`)
            .join('')}</ul>`
        : ''
    }</div>`;
  }
  return html + '</nav>';
}

function shell({ title, body, active, desc, toc = '' }) {
  return `<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc || '通信の仕組みを図で読み解き、ネットワークスペシャリスト試験の水準まで進む日本語の学習書')}">
<link rel="stylesheet" href="assets/style.css">
<script>try{var t=localStorage.getItem('${PREFIX}theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
</head>
<body>
<header class="top">
  <button type="button" class="icon-btn menu-btn" aria-label="目次を開く">${ICON.menu}</button>
  <a class="brand" href="index.html">${MARK}<span>${BRAND}</span></a>
  <div class="search">
    ${ICON.search}
    <input type="search" id="q" placeholder="検索" autocomplete="off" aria-label="章と節を検索">
    <kbd class="kc">/</kbd>
    <div class="search-res" hidden></div>
  </div>
  <button type="button" class="icon-btn theme-btn" aria-label="テーマを切り替え"><span class="i-sun">${ICON.sun}</span><span class="i-moon">${ICON.moon}</span></button>
</header>
<div class="layout">
  <aside class="side">${sidebar(active)}<div class="side-foot">用語と数値は RFC と IEEE の規格に合わせています</div></aside>
  <main class="main">${body}</main>
  ${toc}
</div>
<script src="assets/search-index.js"></script>
<script src="assets/qbank.js"></script>
<script src="assets/app.js"></script>
<script src="assets/quiz.js"></script>
<script src="assets/nvim-nav.js"></script>
</body>
</html>`;
}

function chapterPage(c, i) {
  const prev = chapters[i - 1], next = chapters[i + 1];
  const toc = `<aside class="toc"><div class="toc-h">この章</div><ol>${c.secs
    .map((s, k) => `<li><a href="#${s.id}"><span class="toc-no">${c.numbered === 'false' ? '' : `${c.num}.${k + 1}`}</span>${inline(s.title)}</a></li>`)
    .join('')}</ol></aside>`;
  // 次の章がまだ無いときは、章立てで次に来る章を「準備中」として出す
  const planNext = all[all.indexOf(all.find((x) => x.slug === c.slug)) + 1];
  const nextHTML = next
    ? `<a class="pg next" href="${next.slug}.html"><span class="pg-k">次へ${ICON.right}</span><span class="pg-t">${chLabel(next)}　${esc(next.title)}</span></a>`
    : planNext
      ? `<span class="pg next is-plan"><span class="pg-k">次の章（準備中）</span><span class="pg-t">${chLabel(planNext)}　${esc(planNext.title)}</span></span>`
      : '<span></span>';
  const pager = `<nav class="pager">${prev ? `<a class="pg prev" href="${prev.slug}.html"><span class="pg-k">${ICON.left}前へ</span><span class="pg-t">${chLabel(prev)}　${esc(prev.title)}</span></a>` : `<a class="pg prev" href="index.html"><span class="pg-k">${ICON.left}目次へ</span><span class="pg-t">${BRAND}</span></a>`}${nextHTML}</nav>`;
  const body = `<article class="doc">
  <header class="ch-head">
    <div class="ch-eyebrow">${c.num === '0' ? 'はじめに' : c.appendix ? '付録' : `第 ${c.num} 章`}</div>
    <h1>${esc(c.title)}</h1>
    ${c.lead ? `<p class="lead">${inline(c.lead)}</p>` : ''}
    ${c.secs.length > 1 ? `<div class="ch-meta"><span>${c.secs.length} 節</span>${c.figs ? `<span>図 ${c.figs} 点</span>` : ''}${c.qs ? `<span>確認問題 ${c.qs} 問</span>` : ''}${c.time ? `<span>目安 ${esc(c.time)}</span>` : ''}</div>` : ''}
  </header>
  ${c.body}
  ${pager}
</article>`;
  return shell({ title: `${c.title} — ${BRAND}`, body, active: c.slug, desc: c.lead, toc });
}

// ---------------------------------------------------------------- トップページ
function homePage() {
  const total = chapters.reduce((a, c) => a + c.secs.length, 0);
  const figs = chapters.reduce((a, c) => a + c.figs, 0);
  const parts = [...new Set(all.map((c) => c.part))];
  const list = parts
    .map((p) => {
      const cs = all.filter((c) => c.part === p);
      return `<div class="plan-part"><h3 class="plan-h">${esc(p)}</h3><ol class="plan-list">${cs
        .map((c) =>
          c.ready
            ? `<li><a class="plan-row" href="${c.slug}.html"><span class="plan-no">${navNo(c)}</span><span class="plan-t">${esc(c.title)}</span><span class="plan-d">${inline(c.lead || '')}</span><span class="plan-m">${c.secs.length} 節 · 図 ${c.figs} · 問題 ${c.qs}<span class="nav-prog" data-ch="${c.slug}" data-total="${c.secs.length}"></span></span></a></li>`
            : `<li><div class="plan-row is-plan"><span class="plan-no">${navNo(c)}</span><span class="plan-t">${esc(c.title)}</span><span class="plan-d">${inline(c.lead || '')}</span><span class="plan-m">準備中 · 目安 ${esc(c.time)}</span></div></li>`
        )
        .join('')}</ol></div>`;
    })
    .join('');
  const first = chapters[0];
  const body = `<div class="home">
  <section class="hero">
    <div class="hero-text">
      <div class="ch-eyebrow">ネットワークスペシャリスト試験の水準まで</div>
      <h1>通信の仕組みを、<br>ヘッダ 1 枚ずつ図で追う</h1>
      <p class="lead">ブラウザが URL を開くとき、データには層ごとにヘッダが付き、ルータを越えるたびに一部が書き換わります。その動きを図で示し、各章の確認問題で確かめながら、試験で問われる設計と運用まで進みます。</p>
      <div class="hero-act"><a class="btn primary" href="${first.slug}.html">${chLabel(first)}から読む</a><a class="btn" id="resume" href="${first.slug}.html" hidden>続きから</a></div>
      <dl class="hero-stats"><div><dt>公開</dt><dd>${chapters.length}<span class="of"> / ${all.length} 章</span></dd></div><div><dt>図</dt><dd>${figs}</dd></div><div><dt>読了</dt><dd><span id="done-count">0</span><span class="of"> / ${total}</span></dd></div></dl>
    </div>
    <div class="hero-visual">${heroFig()}</div>
  </section>
  <section class="home-sec"><h2 class="home-h">章立て</h2><p class="home-note">${chapters.length === all.length ? `序章、第 1〜${all.length - 2} 章、付録の ${all.length} 章です。` : `序章から付録まで ${all.length} 章の予定です。いま読めるのは色の付いた章だけです。`}</p>${list}</section>
</div>`;
  return shell({ title: `${BRAND} — 通信の仕組みを図で読む`, body, active: '' });
}

// トップの図：HTTP のデータがフレームになるまで（第 1 章の図を短くしたもの）
function heroFig() {
  const app = { t: 'HTTP', w: 4.2, kind: 'app' };
  const tcp = { t: 'TCP 20', w: 2.6, kind: 'tcp' };
  const ip = { t: 'IP 20', w: 2.6, kind: 'ip' };
  const eth = { t: 'Eth 14', w: 2.6, kind: 'eth' };
  const fcs = { t: 'FCS 4', w: 2, kind: 'eth' };
  const sp = (w) => ({ w, kind: 'empty' });
  const L7 = { label: 'L7', cells: [sp(7.8), app] };
  const L4 = { label: 'L4', cells: [sp(5.2), tcp, app] };
  const L3 = { label: 'L3', cells: [sp(2.6), ip, tcp, app] };
  const L2 = { label: 'L2', cells: [eth, ip, tcp, app, fcs] };
  return renderFig(
    'layout',
    { unit: 26, rows: [L7, L4, L3, L2] },
    'HTTP のリクエストに、TCP・IP・Ethernet が順にヘッダを付けてフレームになる。数字はオプションなしのヘッダのバイト数（第 1 章では 1 層ずつ進めて見られます）',
    '1-4'
  );
}

// ---------------------------------------------------------------- 出力
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'assets'), { recursive: true });
for (const f of fs.readdirSync(path.join(ROOT, 'assets'))) fs.copyFileSync(path.join(ROOT, 'assets', f), path.join(OUT, 'assets', f));
chapters.forEach((c, i) => fs.writeFileSync(path.join(OUT, `${c.slug}.html`), chapterPage(c, i)));
// PLAN に無い原稿（例: ch01-local.md = 比較用にローカル LLM が書いた版）は、目次・検索に載せずページだけ出す
for (const [slug, w] of Object.entries(written)) if (!all.some((c) => c.slug === slug)) fs.writeFileSync(path.join(OUT, `${slug}.html`), chapterPage({ ...w, ready: true }, -1));
fs.writeFileSync(path.join(OUT, 'index.html'), homePage());

const strip = (s) => s.replace(/`/g, '').replace(/\*\*/g, '');
const idx = [];
chapters.forEach((c) => {
  idx.push({ t: strip(c.title), u: `${c.slug}.html`, c: chLabel(c) });
  c.secs.forEach((s, k) => {
    idx.push({ t: strip(s.title), u: `${c.slug}.html#${s.id}`, c: c.numbered === 'false' ? chLabel(c) : `${c.num}.${k + 1}` });
    (s.subs || []).forEach((ss) => idx.push({ t: strip(ss.title), u: `${c.slug}.html#${ss.id}`, c: `${c.num}.${k + 1}` }));
  });
});
fs.writeFileSync(path.join(OUT, 'assets', 'search-index.js'), `window.ZN_INDEX=${JSON.stringify(idx)};window.ZN_TOTAL=${chapters.reduce((a, c) => a + c.secs.length, 0)};`);
fs.writeFileSync(path.join(OUT, 'assets', 'qbank.js'), `window.QBANK=${JSON.stringify(QBANK).replace(/</g, '\\u003c')};`);

console.log(`built ${chapters.length}/${all.length} chapters, ${chapters.reduce((a, c) => a + c.figs, 0)} figures, ${QBANK.length} questions → site/`);
