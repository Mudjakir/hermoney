import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from './config.js?v=2';

if (/TEMPEL|GANTI/.test(SUPABASE_URL + SUPABASE_ANON_KEY)) {
  document.body.innerHTML =
    '<div style="padding:32px;font-family:sans-serif;max-width:480px;margin:auto"><h2>Satu langkah lagi</h2>' +
    '<p>Buka file <b>config.js</b>, isi alamat dan kunci Supabase Anda, simpan, lalu muat ulang halaman ini.</p></div>';
  throw new Error('config.js belum diisi');
}

const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ================= Konstanta =================
const CAT_OUT = ['Belanja Bulanan', 'Listrik & Air', 'Transportasi', 'Makan', 'Pulsa & Internet', 'Kesehatan', 'Pendidikan', 'Hiburan', 'Cicilan', 'Pinjaman ke Orang', 'Lainnya'];
const CAT_IN = ['Gaji', 'Pinjaman Kembali', 'Pemasukan Lain'];
const KIND = { bank: 'Bank', cash: 'Dompet Tunai', wallet: 'E-Wallet', savings: 'Tabungan' };
const KIND_IC = { bank: 'bank', cash: 'cash', wallet: 'wallet', savings: 'heart' };
const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const PAGE = 10;

// kategori: [ikon, warna teks/ikon, warna latar]
const CAT = {
  'Belanja Bulanan': ['cart', '#2563eb', '#e3edff'],
  'Gaji': ['briefcase', '#16a34a', '#dcf5e4'],
  'Pemasukan Lain': ['cash', '#16a34a', '#dcf5e4'],
  'Transportasi': ['car', '#ea580c', '#ffe9dc'],
  'Makan': ['utensils', '#7c3aed', '#ece4ff'],
  'Listrik & Air': ['bolt', '#ca8a04', '#fdf1cc'],
  'Pulsa & Internet': ['phone', '#0891b2', '#d9f3f9'],
  'Kesehatan': ['heart', '#db2777', '#fde1ee'],
  'Pendidikan': ['book', '#4f46e5', '#e3e4ff'],
  'Hiburan': ['film', '#c026d3', '#f8e0fb'],
  'Cicilan': ['card', '#475569', '#e6ebf2'],
  'Pinjaman ke Orang': ['users', '#0891b2', '#d9f3f9'],
  'Pinjaman Kembali': ['users', '#16a34a', '#dcf5e4'],
  'Lainnya': ['tag', '#475569', '#e6ebf2'],
  'Tarik tunai': ['cash', '#475569', '#e6ebf2'],
};
const CAT_DARK_FG = {
  '#2563eb': '#7fb0ff', '#16a34a': '#4ade80', '#ea580c': '#fb923c', '#7c3aed': '#a78bfa', '#ca8a04': '#facc15',
  '#0891b2': '#22d3ee', '#db2777': '#f472b6', '#4f46e5': '#818cf8', '#c026d3': '#e879f9', '#475569': '#a8b5cc',
};
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
const isDark = () => document.documentElement.dataset.theme === 'dark';
const CUSTOM_FG = ['#2563eb', '#16a34a', '#ea580c', '#7c3aed', '#ca8a04', '#0891b2', '#db2777', '#4f46e5', '#c026d3'];
const customCat = (c) => {
  let h = 0; for (const ch of String(c)) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const fg = CUSTOM_FG[h % CUSTOM_FG.length];
  return ['tag', fg, rgba(fg, 0.14)];
};
const catStyle = (c) => {
  const [i, fg, bg] = CAT[c] || (c && c !== 'Lainnya' ? customCat(c) : CAT['Lainnya']);
  if (!isDark()) return [i, fg, bg];
  const f = CAT_DARK_FG[fg] || fg;
  return [i, f, rgba(f, 0.18)];
};

const NAV = [
  ['dashboard', 'Dashboard', 'home'],
  ['transaksi', 'Transaksi', 'sliders'],
  ['rekening', 'Rekening', 'wallet'],
  ['anggaran', 'Anggaran', 'pie'],
  ['laporan', 'Laporan', 'chart'],
  ['pengaturan', 'Pengaturan', 'gear'],
];
const TABS = [
  ['dashboard', 'Beranda', 'home'],
  ['transaksi', 'Transaksi', 'sliders'],
  ['laporan', 'Laporan', 'chart'],
  ['pengaturan', 'Pengaturan', 'gear'],
];

// ================= Ikon =================
const P = {
  heart: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>',
  home: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
  wallet: '<path d="M3 7a2 2 0 0 1 2-2h13v4"/><path d="M3 7v11a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2z"/><circle cx="16.5" cy="14.5" r="1"/>',
  card: '<rect x="2" y="5" width="20" height="14" rx="3"/><line x1="2" y1="10" x2="22" y2="10"/>',
  bank: '<path d="M3 9l9-5 9 5"/><path d="M5 9v9M10 9v9M14 9v9M19 9v9"/><path d="M3 21h18"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
  chart: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  cart: '<circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>',
  briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
  car: '<path d="M5 17h14M3 13l2-6h14l2 6v4H3z"/><circle cx="7.5" cy="17" r="1.5"/><circle cx="16.5" cy="17" r="1.5"/>',
  utensils: '<path d="M7 3v8M4 3v5a3 3 0 0 0 6 0V3M7 11v10"/><path d="M17 3c-2 2-3 5-3 8h3v10"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><line x1="11" y1="18" x2="13" y2="18"/>',
  bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
  film: '<rect x="2" y="7" width="20" height="13" rx="2"/><polyline points="17 2 12 7 7 2"/>',
  tag: '<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/>',
  dots: '<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></g>',
  search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="3"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/>',
  bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
  eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>',
  arrowDown: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
  arrowUp: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
  users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  pencil: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="3"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  chev: '<polyline points="6 9 12 15 18 9"/>',
  chevL: '<polyline points="15 18 9 12 15 6"/>',
  chevR: '<polyline points="9 18 15 12 9 6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
};
const ic = (n, c = '') =>
  `<svg class="ic ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;

// ================= State =================
const nowKey = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 7);
const loadHide = () => { try { return localStorage.getItem('hm_hide') === '1'; } catch { return false; } };

const S = {
  user: null, profile: null, family: null,
  accounts: [], txns: [], rules: [], members: [], budgets: [], budgetsOk: true,
  scope: 'family', view: 'dashboard', month: nowKey(), page: 1,
  sel: new Set(), pageOwnIds: [],
  f: { q: '', range: 'month', cat: '', acc: '', kind: '' },
  hide: loadHide(),
};

// ================= Tema (terang / gelap / otomatis) =================
const THEME_KEY = 'hm_theme';
const getMode = () => { try { return localStorage.getItem(THEME_KEY) || 'auto'; } catch { return 'auto'; } };
const mq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
const resolveTheme = (m = getMode()) => (m === 'auto' ? (mq && mq.matches ? 'dark' : 'light') : m);
function applyTheme() {
  const th = resolveTheme();
  document.documentElement.dataset.theme = th;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', th === 'dark' ? '#0b1226' : '#2f6df6');
}
function setMode(m) {
  try { localStorage.setItem(THEME_KEY, m); } catch { /* abaikan */ }
  applyTheme();
  if (S.profile) render();
}
if (mq) {
  const onChange = () => { if (getMode() === 'auto') { applyTheme(); if (S.profile) render(); } };
  if (mq.addEventListener) mq.addEventListener('change', onChange); else if (mq.addListener) mq.addListener(onChange);
}

// ================= Helper =================
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = (n) => (Number(n) < 0 ? '- ' : '') + 'Rp ' + Math.abs(Math.round(Number(n) || 0)).toLocaleString('id-ID');
const money = (n) => (S.hide ? 'Rp ••••••' : rp(n));
// pembulatan tampilan saldo (data asli tidak diubah); disimpan per perangkat
const ROUND_KEY = 'hm_round';
const getRound = () => { try { const r = parseInt(localStorage.getItem(ROUND_KEY), 10); return [1000, 10000, 100000].includes(r) ? r : 1; } catch { return 1; } };
const bmoney = (n) => { const r = getRound(); return money(r > 1 ? Math.round(n / r) * r : n); };
const today = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
const fmtDate = (d) => { const [y, m, dd] = d.split('-'); return `${Number(dd)} ${BULAN[m - 1]} ${y}`; };
const sumOf = (arr) => arr.reduce((s, t) => s + Number(t.amount), 0);
const show = (id, on) => $('#' + id).classList.toggle('hidden', !on);
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('show'), 2800);
}
const myId = () => S.user.id;
const famId = () => S.profile.family_id;
const memberName = (id) => S.members.find((m) => m.id === id)?.name || 'Pasangan';
const accName = (id) => S.accounts.find((a) => a.id === id)?.name || '—';
const isMine = (a) => a.owner_id === myId();
const isFamilyAcc = (a) => !a.owner_id;
// angka dengan titik ribuan: 1000 -> 1.000
const fmtNum = (v) => { const d = String(v ?? '').replace(/\D/g, '').replace(/^0+(?=\d)/, ''); return d ? d.replace(/\B(?=(\d{3})+(?!\d))/g, '.') : ''; };
const num = (v) => Number(String(v ?? '').replace(/\D/g, '')) || 0;
const avInner = (p) => (p && p.avatar_url ? `<img src="${esc(p.avatar_url)}" alt="">` : esc(initial(p && p.name)));
const initial = (s) => (String(s || '?').trim()[0] || '?').toUpperCase();

// cocok di awal kata: "tol" tidak cocok dengan "pentol"
const wordHit = (t, k) => new RegExp('(^|[^a-z0-9])' + String(k).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(t);
function guess(text) {
  const t = (text || '').toLowerCase();
  const hit = S.rules.filter((r) => wordHit(t, r.keyword)).sort((a, b) => b.keyword.length - a.keyword.length)[0];
  return hit ? hit.category : 'Lainnya';
}
// kategori bawaan + kategori buatan keluarga (disisipkan sebelum 'Lainnya' / 'Pemasukan Lain')
function catList(type) {
  const base = type === 'income' ? CAT_IN : CAT_OUT, last = base[base.length - 1];
  const mine = (S.cats || []).filter((c) => c.kind === (type === 'income' ? 'income' : 'expense')).map((c) => c.name);
  return [...base.slice(0, -1), ...mine.filter((n) => !base.includes(n)), last];
}
function catOptions(type, selected) {
  const list = catList(type);
  if (selected && !list.includes(selected)) list.splice(list.length - 1, 0, selected);
  return list.map((c) => `<option ${c === selected ? 'selected' : ''}>${esc(c)}</option>`).join('')
    + (S.catsOk ? '<option value="__new">＋ Tambah kategori baru…</option>' : '');
}
// siapa pemilik rekening: Keluarga / Pribadi / nama pasangan
const ownerTag = (a) => (isFamilyAcc(a) ? 'Keluarga' : isMine(a) ? 'Pribadi' : memberName(a.owner_id));

function accountOptions(filter = () => true, selected) {
  return S.accounts.filter(filter).map((a) =>
    `<option value="${a.id}" ${a.id === selected ? 'selected' : ''}>${esc(a.name)} (${KIND[a.kind]}) · ${esc(ownerTag(a))}</option>`).join('');
}

function balances() {
  const b = {};
  S.accounts.forEach((a) => (b[a.id] = Number(a.opening_balance)));
  const add = (id, v) => { if (id && id in b) b[id] += v; };
  S.txns.forEach((t) => {
    const a = Number(t.amount);
    if (t.type === 'income') add(t.account_id, a);
    else if (t.type === 'expense') add(t.account_id, -a);
    else if (t.type === 'transfer' || t.type === 'withdrawal') { add(t.account_id, -a); add(t.to_account_id, a); }
  });
  return b;
}
const scoped = () => S.scope === 'mine'
  ? S.txns.filter((t) => t.owner_id === myId())
  : S.txns.filter((t) => t.visibility === 'shared');
const scopeAccounts = () => S.scope === 'mine'
  ? S.accounts.filter(isMine)
  : S.accounts.filter(isFamilyAcc);

const isSpend = (t) => t.type === 'expense' || (t.type === 'withdrawal' && !t.to_account_id);
function monthStats(list, ym = S.month) {
  const m = list.filter((t) => t.txn_date.startsWith(ym) && t.status === 'ok');
  return { income: sumOf(m.filter((t) => t.type === 'income')), expense: sumOf(m.filter(isSpend)) };
}
function byCategory(list, ym = S.month) {
  const m = {};
  list.filter((t) => t.txn_date.startsWith(ym) && t.status === 'ok' && isSpend(t))
    .forEach((t) => { const c = t.category || 'Lainnya'; m[c] = (m[c] || 0) + Number(t.amount); });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}
function lastMonths(n) {
  const [y, m] = S.month.split('-').map(Number);
  const out = [];
  for (let i = n - 1; i >= 0; i--) out.push(new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7));
  return out;
}

// tampilan satu transaksi
function txView(t) {
  const pend = t.status === 'pending';
  const wallet = t.type === 'withdrawal' && !!t.to_account_id;
  const isIn = t.type === 'income';
  const cat = pend || wallet ? 'Tarik tunai' : (t.category || 'Lainnya');
  const title = pend ? 'Tarik tunai (belum dicatat)' : wallet ? 'Tarik tunai ke dompet' : (t.description || '(tanpa keterangan)');
  const cls = pend ? 'amber' : isIn ? 'green' : wallet ? 'blue' : 'red';
  const sign = pend || wallet ? '' : isIn ? '+ ' : '- ';
  return { pend, wallet, isIn, cat, title, cls, amount: sign + rp(t.amount) };
}
const labelChip = (t, v) => v.pend
  ? '<span class="chip pend">Perlu dicatat</span>'
  : t.visibility === 'shared' ? '<span class="chip fam">Keluarga</span>' : '<span class="chip pri">Pribadi</span>';
const catChip = (c) => {
  const [i, fg, bg] = catStyle(c);
  return `<span class="chip" style="background:${bg};color:${fg}">${ic(i)}${esc(c)}</span>`;
};

// ================= Login & data =================
async function route(session) {
  if (!session) { show('app', 0); show('onboard', 0); show('auth', 1); return; }
  S.user = session.user;
  const { data } = await sb.from('profiles').select('*').eq('id', S.user.id).maybeSingle();
  if (!data) { show('auth', 0); show('app', 0); show('onboard', 1); return; }
  S.profile = data;
  show('auth', 0); show('onboard', 0); show('app', 1);
  await refresh();
}

async function refresh() {
  const [a, t, r, m, f, b, cg] = await Promise.all([
    sb.from('accounts').select('*').order('created_at'),
    sb.from('transactions').select('*').order('txn_date', { ascending: false }).order('created_at', { ascending: false }),
    sb.from('rules').select('*'),
    sb.from('profiles').select('*'),
    sb.from('families').select('*').eq('id', famId()).single(),
    sb.from('budgets').select('*'),
    sb.from('categories').select('*').order('created_at'),
  ]);
  const err = [a, t, r, m, f].find((x) => x.error);
  if (err) return toast(err.error.message);
  S.budgetsOk = !b.error;
  S.catsOk = !cg.error;
  S.cats = cg.data || [];
  Object.assign(S, { accounts: a.data, txns: t.data, rules: r.data, members: m.data, family: f.data, budgets: b.data || [] });
  S.sel.clear();
  render();
}

async function learnRule(desc, category) {
  const kw = desc.toLowerCase().trim();
  if (!kw || S.rules.some((r) => r.family_id && r.keyword === kw && r.category === category)) return;
  await sb.from('rules').insert({ family_id: famId(), keyword: kw, category });
}

// ================= Kerangka tampilan =================
function fillMonths() {
  const [y, m] = nowKey().split('-').map(Number);
  const keys = [];
  for (let i = 23; i >= -1; i--) keys.push(new Date(Date.UTC(y, m - 1 - i, 1)).toISOString().slice(0, 7));
  if (!keys.includes(S.month)) keys.push(S.month);
  keys.sort();
  $('#month').innerHTML = keys.map((k) => `<option value="${k}">${BULAN[+k.slice(5) - 1]} ${k.slice(0, 4)}</option>`).join('');
}

function scopeHtml() {
  return `
    <button class="scope-b ${S.scope === 'family' ? 'on' : ''}" data-scope="family">${ic('users')}<span><b>Keluarga</b><small>(Bersama)</small></span></button>
    <button class="scope-b ${S.scope === 'mine' ? 'on' : ''}" data-scope="mine">${ic('lock')}<span><b>Pribadi</b><small>(Hanya Saya)</small></span></button>`;
}

function render() {
  const pend = S.txns.filter((t) => t.status === 'pending' && t.owner_id === myId());
  const review = S.txns.filter((t) => t.needs_review && t.owner_id === myId());

  $('#nav').innerHTML = NAV.map(([v, l, i]) =>
    `<button class="nav ${S.view === v ? 'active' : ''}" data-view="${v}">${ic(i)}<span>${l}</span></button>`).join('');
  $('#tabbar').innerHTML = TABS.map(([v, l, i]) =>
    `<button class="tab ${S.view === v ? 'active' : ''}" data-view="${v}">${ic(i)}<span>${l}</span></button>`).join('');
  $('#scope').innerHTML = scopeHtml();
  $('#m-scope').innerHTML = scopeHtml();
  const noScope = ['pengaturan', 'rekening', 'anggaran'].includes(S.view);   // Pengaturan bukan halaman "hasil"
  $('#scope').classList.toggle('hidden', noScope);
  $('#m-scope').classList.toggle('hidden', noScope);

  const h = new Date().getHours();
  const sapa = h < 11 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam';
  const names = S.scope === 'mine' ? [S.profile.name] : (S.members.length ? S.members.map((m) => m.name) : [S.profile.name]);
  $('#greet').textContent = `Selamat ${sapa}, ${names.join(' & ')}`;
  $('#greet-sub').textContent = S.scope === 'mine'
    ? 'Catatan pribadi, hanya terlihat oleh Anda'
    : 'Mari kelola keuangan keluarga dengan bijak 💙';
  $('#month').value = S.month;
  $('#btn-avatar').innerHTML = avInner(S.profile);
  $('#btn-avatar').classList.toggle('has-img', !!S.profile.avatar_url);
  $('#btn-theme').innerHTML = ic(isDark() ? 'sun' : 'moon');

  const badge = $('#badge');
  const nPend = pend.length + review.length;
  badge.classList.toggle('hidden', !nPend);
  badge.textContent = nPend;

  const bnPend = pend.length
    ? `<div class="banner"><span class="bn-t"><span class="bn-ic">${ic('wallet')}</span><span>Ada ${pend.length} tarik tunai menunggu dicatat. Untuk apa uangnya?</span></span><button class="pill bn-btn" data-classify="${pend[0].id}">Catat sekarang</button></div>`
    : '';
  const bnRev = review.length
    ? `<div class="banner rv"><span class="bn-t"><span class="bn-ic">${ic('check')}</span><span>Ada ${review.length} transaksi dari email yang belum dikategorikan.</span></span><button class="pill bn-btn rv-btn" data-review="${review[0].id}">Kategorikan</button></div>`
    : '';
  $('#banner').innerHTML = bnPend + bnRev;

  ({
    dashboard: renderDashboard, transaksi: renderTransaksi, rekening: renderRekening,
    anggaran: renderAnggaran, laporan: renderLaporan, pengaturan: renderPengaturan,
  })[S.view]();
}

const head = (title, icon, add = false) =>
  `<div class="page-head"><h1>${ic(icon)}<span>${title}</span></h1>${add ? `<button class="btn-primary" data-open-add>${ic('plus')}Tambah Transaksi</button>` : ''}</div>`;

function summary() {
  const list = scoped();
  const st = monthStats(list);
  const bal = balances();
  const total = scopeAccounts().reduce((s, a) => s + (bal[a.id] || 0), 0);
  const label = S.scope === 'mine' ? 'Saldo Pribadi Saya' : 'Saldo Total Keluarga';
  return `<div class="sum">
    <div class="sum-d">
      <div class="card sc"><span class="circ in-c">${ic('arrowDown')}</span><div><small>Total Pemasukan</small><b>${rp(st.income)}</b></div></div>
      <div class="card sc"><span class="circ out-c">${ic('arrowUp')}</span><div><small>Total Pengeluaran</small><b>${rp(st.expense)}</b></div></div>
      <div class="card sc hero-c"><span class="circ white-c">${ic('home')}</span><div><small>${label}</small><b class="blue">${bmoney(total)}</b></div></div>
    </div>
    <div class="sum-m">
      <div class="hero">
        <small>${label}<button class="eye" data-eye aria-label="Tampilkan atau sembunyikan saldo">${ic(S.hide ? 'eyeOff' : 'eye')}</button></small>
        <b>${bmoney(total)}</b>
        <span class="hero-ic">${ic('home')}</span>
      </div>
      <div class="mini">
        <div class="card mc"><span class="circ-s in-c">${ic('arrowDown')}</span><small>Total Pemasukan</small><b>${rp(st.income)}</b></div>
        <div class="card mc"><span class="circ-s out-c">${ic('arrowUp')}</span><small>Total Pengeluaran</small><b>${rp(st.expense)}</b></div>
      </div>
    </div>
  </div>`;
}

function miItem(t) {
  const v = txView(t);
  const [i, fg, bg] = catStyle(v.cat);
  const other = t.owner_id !== myId() ? ` · ${esc(memberName(t.owner_id))}` : '';
  const rev = !!t.needs_review && t.owner_id === myId();
  const own = t.owner_id === myId() && !v.pend && !rev;
  const act = v.pend
    ? `<button class="pill" data-classify="${t.id}">Catat</button>`
    : rev ? `<button class="pill rv-btn" data-review="${t.id}">Kategorikan</button>` : labelChip(t, v);
  return `<div class="mi${own ? ' tap' : ''}"${own ? ` data-row="${t.id}"` : ''}>
    <span class="mi-ic" style="background:${bg};color:${fg}">${ic(i)}</span>
    <div class="mi-b"><small>${fmtDate(t.txn_date)}${other}</small><b>${esc(v.title)}</b></div>
    <div class="mi-r"><span class="amt ${v.cls}">${v.amount}</span><span class="mi-r2">${act}</span></div>
    ${own ? `<div class="mi-act"><button type="button" class="btn-ghost sm" data-edit="${t.id}">${ic('pencil')}Ubah</button><button type="button" class="btn-danger sm" data-delrow="${t.id}">${ic('close')}Hapus</button></div>` : ''}
  </div>`;
}

function accRow(a, bal) {
  return `<div class="acc-row">
    <span class="mi-ic ic-blue">${ic(KIND_IC[a.kind])}</span>
    <div><b>${esc(a.name)}</b><small>${KIND[a.kind]} · ${a.owner_id ? esc(memberName(a.owner_id)) : 'Keluarga'}</small></div>
    <span class="bal">${bmoney(bal[a.id] || 0)}</span>
  </div>`;
}

function catBars(list, limit = 99) {
  const all = byCategory(list);
  const total = all.reduce((s, [, v]) => s + v, 0);
  if (!all.length) return '<p class="muted">Belum ada pengeluaran bulan ini.</p>';
  return all.slice(0, limit).map(([c, v]) => {
    const [i, fg, bg] = catStyle(c);
    const pct = total ? Math.round((v / total) * 100) : 0;
    return `<div class="bar-row">
      <div class="bar-top"><span class="mi-ic" style="background:${bg};color:${fg}">${ic(i)}</span><span class="nm">${esc(c)}</span><b>${rp(v)}</b><small>${pct}%</small></div>
      <div class="bar"><i style="width:${Math.max(pct, 2)}%;background:${fg}"></i></div>
    </div>`;
  }).join('');
}

// ================= Dashboard =================
function renderDashboard() {
  const list = scoped();
  const recent = list.filter((t) => t.status === 'ok').slice(0, 6);
  const bal = balances();
  const accs = scopeAccounts();
  $('#page').innerHTML = `<div class="page">
    ${head('Dashboard', 'home', true)}
    ${summary()}
    <div class="two">
      <div class="card pad">
        <div class="card-h"><h3>Rekening &amp; Tabungan</h3></div>
        ${accs.length ? accs.map((a) => accRow(a, bal)).join('')
          : '<p class="muted">Belum ada rekening untuk tampilan ini. Tambahkan di menu Rekening.</p>'}
      </div>
      <div class="card pad">
        <div class="card-h"><h3>Pengeluaran bulan ini</h3><button class="link" data-view="laporan">Detail</button></div>
        ${catBars(list, 5)}
      </div>
    </div>
    <div class="card pad">
      <div class="card-h"><h3>Transaksi terbaru</h3><button class="link" data-view="transaksi">Lihat semua</button></div>
      ${recent.length ? `<div class="mlist">${recent.map(miItem).join('')}</div>` : '<p class="muted">Belum ada transaksi. Tekan Tambah Transaksi untuk mulai.</p>'}
    </div>
  </div>`;
}

// ================= Transaksi =================
const RANGE = [['month', 'Tanggal'], ['7', '7 hari terakhir'], ['30', '30 hari terakhir'], ['all', 'Semua waktu']];
const KINDF = [['', 'Filter'], ['income', 'Pemasukan'], ['expense', 'Pengeluaran'], ['withdraw', 'Tarik tunai'], ['pending', 'Belum dicatat / dikategorikan']];

const opts = (arr, sel) => arr.map(([v, l]) => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(l)}</option>`).join('');

function renderTransaksi() {
  const f = S.f;
  const cats = [['', 'Kategori'], ...[...catList('expense'), ...catList('income'), 'Tarik tunai'].map((c) => [c, c])];
  const accs = [['', 'Rekening'], ...S.accounts.filter((a) => isMine(a) || isFamilyAcc(a)).map((a) => [a.id, `${a.name} · ${ownerTag(a)}`])];
  $('#page').innerHTML = `<div class="page">
    ${head('Transaksi', 'sliders', true)}
    ${summary()}
    <div class="filters">
      <label class="search">${ic('search')}<input id="f-q" placeholder="Cari transaksi..." value="${esc(f.q)}" autocomplete="off"></label>
      <div class="pills">
        <label class="pill-select">${ic('calendar')}<select id="f-range">${opts(RANGE, f.range)}</select>${ic('chev')}</label>
        <label class="pill-select">${ic('grid')}<select id="f-cat">${opts(cats, f.cat)}</select>${ic('chev')}</label>
        <label class="pill-select">${ic('card')}<select id="f-acc">${opts(accs, f.acc)}</select>${ic('chev')}</label>
        <label class="pill-select">${ic('sliders')}<select id="f-kind">${opts(KINDF, f.kind)}</select>${ic('chev')}</label>
      </div>
    </div>
    <div id="f-sum"></div>
    <div class="card tbl-wrap" id="txn-area"></div>
  </div>`;
  updateTxnArea();
}

function filteredTxns() {
  const f = S.f;
  let list = scoped();
  if (f.range === 'month') list = list.filter((t) => t.txn_date.startsWith(S.month));
  else if (f.range === '7' || f.range === '30') {
    const d = new Date(Date.now() + 8 * 3600e3 - Number(f.range) * 86400e3).toISOString().slice(0, 10);
    list = list.filter((t) => t.txn_date >= d);
  }
  const q = f.q.trim().toLowerCase();
  if (q) list = list.filter((t) => `${t.description || ''} ${txView(t).cat} ${accName(t.account_id)}`.toLowerCase().includes(q));
  if (f.cat) list = list.filter((t) => txView(t).cat === f.cat);
  if (f.acc) list = list.filter((t) => t.account_id === f.acc || t.to_account_id === f.acc);
  if (f.kind === 'income') list = list.filter((t) => t.type === 'income');
  else if (f.kind === 'expense') list = list.filter(isSpend);
  else if (f.kind === 'withdraw') list = list.filter((t) => t.type === 'withdrawal');
  else if (f.kind === 'pending') list = list.filter((t) => t.status === 'pending' || t.needs_review);
  return list;
}

function pagerHtml(total, pages, start) {
  const from = total ? start + 1 : 0;
  const to = Math.min(total, start + PAGE);
  let b = Math.min(pages, Math.max(1, S.page - 2) + 4);
  const a = Math.max(1, b - 4);
  const nums = [];
  for (let i = a; i <= b; i++) nums.push(i);
  return `<div class="pager">
    <span>Menampilkan ${from}–${to} dari ${total} transaksi</span>
    <div class="pg">
      <button class="pgb" data-page="${S.page - 1}" ${S.page <= 1 ? 'disabled' : ''} aria-label="Sebelumnya">${ic('chevL')}</button>
      ${nums.map((n) => `<button class="pgb ${n === S.page ? 'on' : ''}" data-page="${n}">${n}</button>`).join('')}
      <button class="pgb" data-page="${S.page + 1}" ${S.page >= pages ? 'disabled' : ''} aria-label="Berikutnya">${ic('chevR')}</button>
    </div>
  </div>`;
}

function updateFilterSummary() {
  const el = $('#f-sum'); if (!el) return;
  const f = S.f;
  const period = f.range === 'month' ? (() => { const [y, m] = S.month.split('-'); return `${BULAN[m - 1]} ${y}`; })()
    : (RANGE.find((r) => r[0] === f.range) || [, ''])[1];
  const chips = [];
  if (f.q.trim()) chips.push(['q', `Cari: “${f.q.trim()}”`]);
  if (f.cat) chips.push(['cat', `Kategori: ${f.cat}`]);
  if (f.acc) chips.push(['acc', `Rekening: ${accName(f.acc)}`]);
  if (f.kind) chips.push(['kind', (KINDF.find((k) => k[0] === f.kind) || [, ''])[1]]);
  if (f.range !== 'month') chips.push(['range', null]);
  el.innerHTML = `<div class="fsum"><span class="fsum-p">${ic('calendar')}${esc(period)}</span>`
    + chips.filter((x) => x[1]).map(([k, l]) => `<button type="button" class="fchip" data-clearf="${k}">${esc(l)} <b>✕</b></button>`).join('')
    + (chips.length > (f.range !== 'month' ? 1 : 0) || f.range !== 'month' ? '<button type="button" class="fchip reset" data-clearf="all">Hapus semua filter</button>' : '')
    + '</div>';
  [['f-range', f.range !== 'month'], ['f-cat', !!f.cat], ['f-acc', !!f.acc], ['f-kind', !!f.kind]].forEach(([id, on]) => {
    const s = document.getElementById(id); if (s && s.parentElement) s.parentElement.classList.toggle('active', on);
  });
}

function updateTxnArea() {
  updateFilterSummary();
  const el = $('#txn-area'); if (!el) return;
  const all = filteredTxns();
  const pages = Math.max(1, Math.ceil(all.length / PAGE));
  S.page = Math.min(Math.max(1, S.page), pages);
  const start = (S.page - 1) * PAGE;
  const rows = all.slice(start, start + PAGE);
  S.pageOwnIds = rows.filter((t) => t.owner_id === myId()).map((t) => t.id);
  const allSel = S.pageOwnIds.length > 0 && S.pageOwnIds.every((id) => S.sel.has(id));

  if (!rows.length) {
    el.innerHTML = '<div class="empty">Belum ada transaksi yang cocok.</div>' + pagerHtml(0, 1, 0);
    return;
  }

  const bulk = S.sel.size
    ? `<div class="bulk"><span>${S.sel.size} dipilih</span><button class="btn-danger" data-bulkdel>Hapus</button><button class="link" data-clearsel>Batal</button></div>`
    : '';

  const tr = rows.map((t) => {
    const v = txView(t);
    const mine = t.owner_id === myId();
    const other = !mine ? `<small>oleh ${esc(memberName(t.owner_id))}</small>` : '';
    const acc = S.accounts.find((a) => a.id === t.account_id);
    return `<tr>
      <td>${mine ? `<input class="cb" type="checkbox" data-sel="${t.id}" ${S.sel.has(t.id) ? 'checked' : ''}>` : ''}</td>
      <td>${fmtDate(t.txn_date)}</td>
      <td class="ttl"><b>${esc(v.title)}</b>${other}</td>
      <td>${catChip(v.cat)}</td>
      <td><span class="acc-c">${ic(acc ? KIND_IC[acc.kind] : 'bank')}${esc(accName(t.account_id))}</span></td>
      <td class="r"><span class="amt ${v.cls}">${v.amount}</span></td>
      <td>${labelChip(t, v)}</td>
      <td class="act">${v.pend ? `<button class="pill" data-classify="${t.id}">Catat</button>` : (t.needs_review && mine) ? `<button class="pill rv-btn" data-review="${t.id}">Kategorikan</button>`
        : mine ? `<span class="rowbtns"><button type="button" class="rowbtn" data-edit="${t.id}" aria-label="Ubah" title="Ubah">${ic('pencil')}</button><button type="button" class="rowbtn del" data-delrow="${t.id}" aria-label="Hapus" title="Hapus">${ic('close')}</button></span>` : ''}</td>
    </tr>`;
  }).join('');

  el.innerHTML = `${bulk}
    <div class="only-d"><table class="tbl-d">
      <thead><tr>
        <th><input class="cb" type="checkbox" data-selall ${allSel ? 'checked' : ''} ${S.pageOwnIds.length ? '' : 'disabled'}></th>
        <th>Tanggal</th><th>Deskripsi</th><th>Kategori</th><th>Rekening</th><th class="r">Jumlah</th><th>Label</th><th>Aksi</th>
      </tr></thead>
      <tbody>${tr}</tbody>
    </table></div>
    <div class="only-m"><div class="mlist">${rows.map(miItem).join('')}</div></div>
    ${pagerHtml(all.length, pages, start)}`;
}

// ================= Rekening =================
function renderRekening() {
  const bal = balances();
  $('#page').innerHTML = `<div class="page">
    ${head('Rekening', 'wallet')}
    <form id="form-account" class="card pad stack">
      <h3>Tambah rekening / dompet</h3>
      <div class="form-grid">
        <input class="inp" name="name" placeholder="Nama, misal: BCA Utama" required>
        <select class="inp" name="kind">
          <option value="bank">Bank</option>
          <option value="cash">Dompet Tunai</option>
          <option value="wallet">E-Wallet</option>
          <option value="savings">Tabungan</option>
        </select>
        <input class="inp" name="opening" type="text" inputmode="numeric" autocomplete="off" data-money placeholder="Saldo awal (Rp)" value="0">
        <select class="inp" name="owner"><option value="me">Milik saya (pribadi)</option><option value="family">Milik keluarga (bersama)</option></select>
      </div>
      <div class="row-btn">
        <span class="muted small">Rekening keluarga masuk ke saldo keluarga. Dompet Tunai dipakai untuk uang tarik tunai yang belum dibelanjakan.</span>
        <button class="btn-primary">Tambah</button>
      </div>
    </form>
    <div class="acc-grid">${S.accounts.map((a) => `
      <div class="card acc-card">
        <div class="top2"><span class="mi-ic ic-blue">${ic(KIND_IC[a.kind])}</span>
          <div><b>${esc(a.name)}</b><br><small class="muted">${KIND[a.kind]} · ${a.owner_id ? esc(memberName(a.owner_id)) : 'Keluarga'}</small></div></div>
        <b class="big">${bmoney(bal[a.id] || 0)}</b>
        <button type="button" class="btn-ghost small" data-bal="${a.id}">Sesuaikan saldo</button>
      </div>`).join('') || '<p class="muted">Belum ada rekening.</p>'}
    </div>
  </div>`;
}

// ================= Anggaran =================
function renderAnggaran() {
  let body;
  if (!S.budgetsOk) {
    body = `<div class="notice"><b>Menu Anggaran perlu satu langkah tambahan (hanya sekali).</b><br>
      Buka Supabase &gt; SQL Editor, tempel isi file <b>update-anggaran.sql</b>, lalu klik Run. Setelah itu muat ulang halaman ini.</div>`;
  } else {
    const spentList = S.txns.filter((t) => t.visibility === 'shared');
    const spent = Object.fromEntries(byCategory(spentList));
    const totB = S.budgets.reduce((s, b) => s + Number(b.amount), 0);
    const totS = S.budgets.reduce((s, b) => s + (spent[b.category] || 0), 0);
    const rows = [...S.budgets].sort((a, b) => a.category.localeCompare(b.category)).map((b) => {
      const sp = spent[b.category] || 0;
      const pct = Math.round((sp / Number(b.amount)) * 100);
      const col = pct >= 100 ? '#ef4444' : pct >= 80 ? '#f59e0b' : '#16a34a';
      const [i, fg, bg] = catStyle(b.category);
      const left = Number(b.amount) - sp;
      return `<div class="card pad">
        <div class="bar-top"><span class="mi-ic" style="background:${bg};color:${fg}">${ic(i)}</span>
          <span class="nm">${esc(b.category)}</span>
          <button class="dots" data-delbudget="${b.id}" aria-label="Hapus anggaran">✕</button></div>
        <div class="row-btn"><span>${rp(sp)} <span class="muted">dari ${rp(b.amount)}</span></span><b style="color:${col}">${pct}%</b></div>
        <div class="bar prog-wrap"><i style="width:${Math.min(pct, 100)}%;background:${col}"></i></div>
        <small class="muted">${left >= 0 ? `Sisa ${rp(left)}` : `Lebih ${rp(-left)}`}</small>
      </div>`;
    }).join('');
    body = `
      <form id="form-budget" class="card pad stack">
        <h3>Atur anggaran bulanan</h3>
        <div class="form-grid">
          <select class="inp" name="category">${catOptions('expense', 'Belanja Bulanan')}</select>
          <input class="inp" name="amount" type="text" inputmode="numeric" autocomplete="off" data-money placeholder="Batas per bulan (Rp)" required>
        </div>
        <div class="row-btn"><span class="muted small">Dihitung dari transaksi yang dibagikan ke keluarga pada bulan terpilih.</span><button class="btn-primary">Simpan</button></div>
      </form>
      ${S.budgets.length ? `<div class="card pad"><div class="row-btn"><span class="muted">Total terpakai bulan ini</span><b>${rp(totS)} <span class="muted">dari ${rp(totB)}</span></b></div></div>` : ''}
      ${rows || '<div class="card pad"><p class="muted" style="margin:0">Belum ada anggaran. Pilih kategori dan isi batas di atas.</p></div>'}`;
  }
  $('#page').innerHTML = `<div class="page">${head('Anggaran', 'pie')}${body}</div>`;
}

// ================= Laporan =================
function renderLaporan() {
  const list = scoped();
  const st = monthStats(list);
  const net = st.income - st.expense;
  const months = lastMonths(6);
  const stats = months.map((ym) => [ym, monthStats(list, ym)]);
  const max = Math.max(1, ...stats.flatMap(([, s]) => [s.income, s.expense]));
  const pct = (v) => Math.round((v / max) * 100);
  $('#page').innerHTML = `<div class="page">
    ${head('Laporan', 'chart')}
    <div class="sum"><div class="sum-d">
      <div class="card sc"><span class="circ in-c">${ic('arrowDown')}</span><div><small>Pemasukan</small><b>${rp(st.income)}</b></div></div>
      <div class="card sc"><span class="circ out-c">${ic('arrowUp')}</span><div><small>Pengeluaran</small><b>${rp(st.expense)}</b></div></div>
      <div class="card sc hero-c"><span class="circ white-c">${ic('pie')}</span><div><small>Selisih bulan ini</small><b class="${net >= 0 ? 'green' : 'red'}">${rp(net)}</b></div></div>
    </div>
    <div class="sum-m"><div class="mini" style="margin-top:0">
      <div class="card mc"><span class="circ-s in-c">${ic('arrowDown')}</span><small>Pemasukan</small><b>${rp(st.income)}</b></div>
      <div class="card mc"><span class="circ-s out-c">${ic('arrowUp')}</span><small>Pengeluaran</small><b>${rp(st.expense)}</b></div>
    </div><div class="card pad" style="margin-top:12px"><div class="row-btn"><span class="muted">Selisih bulan ini</span><b class="${net >= 0 ? 'green' : 'red'}">${rp(net)}</b></div></div></div></div>
    <div class="two">
      <div class="card pad"><div class="card-h"><h3>Pengeluaran per kategori</h3></div>${catBars(list)}</div>
      <div class="card pad"><div class="card-h"><h3>6 bulan terakhir</h3></div>
        <div class="trend">${stats.map(([ym, s]) => `
          <div class="tcol"><div class="tbars">
            <i class="b-in" style="height:${pct(s.income)}%" title="Pemasukan ${rp(s.income)}"></i>
            <i class="b-out" style="height:${pct(s.expense)}%" title="Pengeluaran ${rp(s.expense)}"></i>
          </div><small>${BULAN[+ym.slice(5) - 1]}</small></div>`).join('')}</div>
        <div class="legend"><span><i style="background:#3b82f6"></i>Pemasukan</span><span><i style="background:#ef4444"></i>Pengeluaran</span></div>
      </div>
    </div>
  </div>`;
}

// ================= Pengaturan =================
function renderPengaturan() {
  const p = S.profile, hasPic = !!p.avatar_url;
  $('#page').innerHTML = `<div class="page set-page">
    ${head('Pengaturan', 'gear')}

    <div class="card pad prof">
      <button type="button" class="avatar big${hasPic ? ' has-img' : ''}" data-pick-photo aria-label="Ganti foto profil">${avInner(p)}<span class="cam">${ic('pencil')}</span></button>
      <div class="prof-t">
        <b>${esc(p.name)}</b>
        <small>${esc(S.user.email)}</small>
        <span class="prof-a"><button type="button" class="link" data-pick-photo>${hasPic ? 'Ganti foto' : 'Tambah foto'}</button>${hasPic ? '<button type="button" class="link del" data-del-photo>Hapus</button>' : ''}</span>
      </div>
      <input type="file" id="photo-file" accept="image/*" hidden>
    </div>

    <div class="card pad fam">
      <div class="fam-h"><span class="fam-n"><small>Keluarga</small><b>${esc(S.family?.name)}</b></span>
        <span class="fam-m">${S.members.map((m) => `<span class="avatar xs${m.avatar_url ? ' has-img' : ''}" title="${esc(m.name)}">${avInner(m)}</span>`).join('')}</span></div>
      <div class="fam-c"><span class="muted small">Kode undangan</span><span class="code">${esc(S.family?.invite_code)}</span>
        <span class="fam-b"><button class="btn-ghost sm" data-copy="${esc(S.family?.invite_code)}">Salin</button><button class="btn-primary sm" data-share-invite>Bagikan</button></span></div>
    </div>

    <div class="card pad list">
      <button type="button" class="set-link" data-view="rekening"><span class="mi-ic ic-blue">${ic('wallet')}</span><span class="sl-t"><b>Rekening &amp; Tabungan</b></span>${ic('chevR')}</button>
      <button type="button" class="set-link" data-view="anggaran"><span class="mi-ic ic-blue">${ic('pie')}</span><span class="sl-t"><b>Anggaran</b></span>${ic('chevR')}</button>
      <button type="button" class="set-link" data-pick="theme"><span class="mi-ic ic-blue">${ic('moon')}</span><span class="sl-t"><b>Tampilan</b></span><span class="sl-v">${{ auto: 'Otomatis', light: 'Terang', dark: 'Gelap' }[getMode()]}</span>${ic('chevR')}</button>
      <button type="button" class="set-link" data-pick="round"><span class="mi-ic ic-blue">${ic('wallet')}</span><span class="sl-t"><b>Pembulatan saldo</b></span><span class="sl-v">${{ 1: 'Tepat', 1000: 'Ribuan', 10000: 'Puluhan ribu', 100000: 'Ratusan ribu' }[getRound()]}</span>${ic('chevR')}</button>
      <button type="button" class="set-link" data-pick="zoom"><span class="mi-ic ic-blue">${ic('sliders')}</span><span class="sl-t"><b>Ukuran tampilan</b></span><span class="sl-v">${getZoom()}%</span>${ic('chevR')}</button>
      <button type="button" class="set-link" data-pick="backup"><span class="mi-ic ic-blue">${ic('download')}</span><span class="sl-t"><b>Cadangan</b></span>${ic('chevR')}</button>
    </div>

    <button class="btn-ghost logout" id="btn-logout">Keluar</button>
  </div>`;
}

// ================= Aksi =================
function syncShare() {
  const f = $('#form-add');
  const acc = S.accounts.find((x) => x.id === f.account.value);
  const fam = !!(acc && isFamilyAcc(acc));
  // pindah dari rekening keluarga ke pribadi: mulai dari "Pribadi"
  if (f.dataset.fam === '1' && !fam) f.shared.checked = false;
  f.dataset.fam = fam ? '1' : '0';
  if (fam) f.shared.checked = true;              // rekening keluarga selalu dibagikan
  $('#share-row').classList.toggle('hidden', fam); // jadi tombolnya tidak perlu tampil
  const on = f.shared.checked;
  $('#share-ic').innerHTML = ic(on ? 'users' : 'lock');
  $('#share-b').textContent = on ? 'Bagikan ke keluarga' : 'Pribadi';
  $('#share-s').textContent = on ? 'Terlihat oleh seluruh keluarga' : 'Hanya Anda yang melihat';
}

function openAdd() {
  const f = $('#form-add');
  f.reset();
  delete f.category.dataset.manual;
  f.dataset.type = 'expense';
  document.querySelectorAll('#add-type [data-addtype]').forEach((b) => b.classList.toggle('on', b.dataset.addtype === 'expense'));
  f.category.innerHTML = catOptions('expense', 'Lainnya');
  f.account.innerHTML = accountOptions((a) => isMine(a) || isFamilyAcc(a))
    || '<option value="">(belum ada rekening)</option>';
  f.dataset.fam = '0';
  syncShare();
  $('#dlg-add').showModal();
  setTimeout(() => f.amount.focus(), 50);
}

function setAddType(type) {
  if (type === 'withdrawal') {
    const amt = $('#form-add').amount.value;
    $('#dlg-add').close(); openWithdraw();
    $('#form-withdraw').amount.value = amt;
    return;
  }
  if ($('#dlg-withdraw').open) {   // kembali dari Tarik tunai ke Pengeluaran / Pemasukan
    const amt = $('#form-withdraw').amount.value;
    $('#dlg-withdraw').close(); openAdd();
    $('#form-add').amount.value = amt;
  }
  const f = $('#form-add');
  f.dataset.type = type;
  document.querySelectorAll('#add-type [data-addtype]').forEach((b) => b.classList.toggle('on', b.dataset.addtype === type));
  delete f.category.dataset.manual;
  f.category.innerHTML = catOptions(type, guess(f.desc.value));
}

async function saveTxn(f) {
  const account = S.accounts.find((a) => a.id === f.account.value);
  if (!account) return toast('Tambahkan rekening dulu di menu Rekening');
  if (num(f.amount.value) < 1) return toast('Isi jumlah uangnya dulu');
  const type = f.dataset.type || 'expense';
  const desc = f.desc.value.trim();
  const category = f.category.value;
  if (f.category.dataset.manual) await learnRule(desc, category);

  const { error } = await sb.from('transactions').insert({
    family_id: famId(), owner_id: myId(), account_id: account.id,
    type, amount: num(f.amount.value),
    description: desc, category,
    visibility: isFamilyAcc(account) || f.shared.checked ? 'shared' : 'private',
    status: 'ok', txn_date: today(), source: 'manual',
  });
  if (error) return toast(error.message);
  $('#dlg-add').close();
  toast('Tersimpan');
  await refresh();
}

function syncWd() {
  const f = $('#form-withdraw');
  const mode = f.querySelector('[name=mode]:checked').value;
  $('#wd-spend').classList.toggle('hidden', mode === 'wallet');
  $('#wd-cash').classList.toggle('hidden', mode === 'spend' || f.cash.options.length < 2);
}

function openWithdraw(pendingId) {
  const f = $('#form-withdraw');
  const pending = pendingId ? S.txns.find((t) => t.id === pendingId) : null;
  f.reset();
  f.pendingId.value = pending?.id || '';
  f.amount.value = pending ? fmtNum(pending.amount) : '';
  f.account.innerHTML = accountOptions((a) => a.kind !== 'cash' && (isMine(a) || isFamilyAcc(a)), pending?.account_id);
  const cash = S.accounts.filter((a) => a.kind === 'cash' && (isMine(a) || isFamilyAcc(a)));
  f.cash.innerHTML = cash.map((a) => `<option value="${a.id}">${esc(a.name)}</option>`).join('')
    || '<option value="">Dompet Tunai (dibuat otomatis)</option>';
  f.category.innerHTML = catOptions('expense', 'Lainnya');
  document.querySelectorAll('[data-mic]').forEach((el) => { el.innerHTML = ic(el.dataset.mic); });
  $('#wd-type').classList.toggle('hidden', !!pending);   // tarik tunai dari email: jenisnya sudah pasti
  document.querySelectorAll('#wd-type [data-addtype]').forEach((b) => b.classList.toggle('on', b.dataset.addtype === 'withdrawal'));
  syncWd();
  $('#dlg-withdraw').showModal();
}

async function saveWithdraw(f) {
  const mode = f.querySelector('[name=mode]:checked').value;
  let cashId = f.cash.value || null;
  const desc = f.desc.value.trim();
  if (num(f.amount.value) < 1) return toast('Isi jumlah uangnya dulu');
  if (mode === 'wallet' && !cashId) {   // belum punya dompet: buatkan otomatis
    const { data, error } = await sb.from('accounts')
      .insert({ family_id: famId(), owner_id: myId(), name: 'Dompet Tunai', kind: 'cash', opening_balance: 0 }).select().single();
    if (error || !data || !data.id) return toast(error ? error.message : 'Gagal membuat Dompet Tunai');
    cashId = data.id;
  }

  const account = S.accounts.find((a) => a.id === f.account.value);
  if (!account) return toast('Pilih rekening asal dulu');
  const fields = mode === 'wallet'
    ? { to_account_id: cashId, category: null, description: 'Tarik tunai (dompet)' }
    : { to_account_id: null, category: f.category.value, description: desc || 'Tarik tunai' };
  if (mode === 'spend' && desc) await learnRule(desc, f.category.value);

  const payload = { ...fields, type: 'withdrawal', account_id: account.id, amount: num(f.amount.value), status: 'ok' };
  const { error } = f.pendingId.value
    ? await sb.from('transactions').update(payload).eq('id', f.pendingId.value)
    : await sb.from('transactions').insert({
        ...payload, family_id: famId(), owner_id: myId(), source: 'manual',
        txn_date: today(), visibility: isFamilyAcc(account) ? 'shared' : 'private',
      });
  if (error) return toast(error.message);
  $('#dlg-withdraw').close();
  toast('Tarik tunai dicatat');
  await refresh();
}

function openEdit(id) {
  const t = S.txns.find((x) => x.id === id);
  if (!t || t.owner_id !== myId()) return;
  const f = $('#form-edit');
  const v = txView(t);
  f.txnId.value = t.id;
  f.desc.value = t.description || '';
  f.date.value = t.txn_date;
  $('#edit-cat-wrap').classList.toggle('hidden', v.wallet);
  f.category.innerHTML = catOptions(t.type === 'income' ? 'income' : 'expense', t.category || 'Lainnya');
  const acc = S.accounts.find((a) => a.id === t.account_id);
  f.visibility.value = t.visibility;
  f.visibility.disabled = !!(acc && isFamilyAcc(acc));
  $('#edit-info').textContent = `${rp(t.amount)} · ${accName(t.account_id)}`;
  $('#dlg-edit h3').textContent = t.needs_review ? 'Kategorikan transaksi' : 'Ubah Transaksi';
  $('#dlg-edit').showModal();
}

async function saveEdit(f) {
  const t = S.txns.find((x) => x.id === f.txnId.value);
  if (!t) return;
  const v = txView(t);
  const desc = f.desc.value.trim() || t.description;
  const upd = { description: desc, visibility: f.visibility.disabled ? 'shared' : f.visibility.value, needs_review: false };
  if (f.date.value) upd.txn_date = f.date.value;
  if (!v.wallet) {
    upd.category = f.category.value;
    if (upd.category !== t.category) await learnRule(desc, upd.category);
  }
  const { error } = await sb.from('transactions').update(upd).eq('id', t.id);
  if (error) return toast(error.message);
  $('#dlg-edit').close();
  toast(t.needs_review ? 'Kategori disimpan' : 'Tersimpan');
  await refresh();
}

// pindah halaman + simpan riwayat, supaya tombol Kembali di HP/browser kembali ke halaman sebelumnya
function go(view) {
  if (view !== S.view) history.pushState({ view }, '');
  S.view = view; S.page = 1; render();
}
window.addEventListener('popstate', (e) => {
  S.view = (e.state && e.state.view) || 'dashboard'; S.page = 1;
  if (S.user) render();
});
try { history.replaceState({ view: S.view }, ''); } catch {}

const ZOOM_KEY = 'hm_zoom';
const getZoom = () => { try { const z = parseInt(localStorage.getItem(ZOOM_KEY), 10); return z >= 40 && z <= 150 ? z : 100; } catch { return 100; } };
function setZoom(z) {
  try { localStorage.setItem(ZOOM_KEY, String(z)); } catch {}
  document.documentElement.style.zoom = z / 100;
  toast('Ukuran tampilan ' + z + '%');
  if (S.user) render();
}

function setRound(r) {
  try { localStorage.setItem(ROUND_KEY, String(r)); } catch {}
  toast(r > 1 ? 'Saldo dibulatkan ke terdekat' : 'Saldo ditampilkan tepat');
  render();
}

function openPick(kind) {
  const cur = getMode();
  const opts = kind === 'theme'
    ? [['auto', 'Otomatis', 'Ikuti pengaturan HP'], ['light', 'Terang', ''], ['dark', 'Gelap', '']].map(([v, l, d]) => ({ k: 'theme:' + v, l, d, on: cur === v }))
    : kind === 'round'
    ? [[1, 'Tepat', 'Rp 8.188.405'], [1000, 'Ribuan', 'Rp 8.188.000'], [10000, 'Puluhan ribu', 'Rp 8.190.000'], [100000, 'Ratusan ribu', 'Rp 8.200.000']].map(([v, l, d]) => ({ k: 'round:' + v, l, d: 'Contoh: ' + d, on: getRound() === v }))
    : kind === 'zoom'
    ? [50, 75, 90, 100, 110, 125].map((z) => ({ k: 'zoom:' + z, l: z + '%', d: z === 100 ? 'Standar' : z < 100 ? 'Lebih kecil, muat lebih banyak' : 'Lebih besar', on: getZoom() === z }))
    : [{ k: 'backup:csv', l: 'Excel', d: 'Daftar transaksi, bisa dibuka di Excel' }, { k: 'backup:json', l: 'Arsip lengkap', d: 'Semua data, untuk disimpan sebagai cadangan' }];
  $('#pick-title').textContent = kind === 'theme' ? 'Tampilan' : kind === 'zoom' ? 'Ukuran tampilan' : kind === 'round' ? 'Pembulatan saldo' : 'Cadangan data';
  $('#pick-list').innerHTML = opts.map((o) => `<button type="button" class="pick-opt${o.on ? ' on' : ''}" data-pick-do="${o.k}"><span><b>${o.l}</b>${o.d ? `<small>${o.d}</small>` : ''}</span>${o.on ? ic('check') : ''}</button>`).join('');
  $('#dlg-pick').showModal();
}

function openBal(id) {
  const acc = S.accounts.find((x) => x.id === id); if (!acc) return;
  const f = $('#form-bal');
  f.accId.value = id;
  $('#bal-info').textContent = acc.name + ' · saat ini ' + money(balances()[id] || 0);
  f.target.value = fmtNum(balances()[id] || 0);
  $('#dlg-bal').showModal();
}

async function saveBal(f) {
  const id = f.accId.value;
  const acc = S.accounts.find((x) => x.id === id); if (!acc) return;
  const target = num(f.target.value);
  // saldo awal baru = saldo asli - total transaksi yang sudah tercatat
  const cur = balances()[id] || 0;
  const { error } = await sb.from('accounts').update({ opening_balance: Number(acc.opening_balance) + (target - cur) }).eq('id', id);
  if (error) return toast(error.message);
  $('#dlg-bal').close();
  toast('Saldo disesuaikan');
  await refresh();
}

async function saveCat(f) {
  const name = f.name.value.trim().replace(/\s+/g, ' ').slice(0, 30);
  const tg = S.catTarget; if (!name || !tg) return;
  const all = [...catList('expense'), ...catList('income'), 'Tarik tunai'];
  let final = all.find((c) => c.toLowerCase() === name.toLowerCase());
  if (!final) {
    const { error } = await sb.from('categories').insert({ family_id: famId(), name, kind: tg.kind });
    if (error) return toast(error.message);
    S.cats = [...(S.cats || []), { name, kind: tg.kind }];
    final = name;
  }
  $('#dlg-cat').close();
  const sel = tg.sel;
  sel.innerHTML = catOptions(tg.kind, final);
  sel.value = final; sel.dataset.last = final;
  if (sel.form.id === 'form-add') sel.dataset.manual = '1';
  toast('Kategori ditambahkan');
}

async function saveAccount(f) {
  const fd = new FormData(f);
  const { error } = await sb.from('accounts').insert({
    family_id: famId(),
    owner_id: fd.get('owner') === 'me' ? myId() : null,
    name: String(fd.get('name')).trim(),
    kind: fd.get('kind'),
    opening_balance: num(fd.get('opening')),
  });
  if (error) return toast(error.message);
  toast('Rekening ditambahkan');
  await refresh();
}

// kecilkan foto jadi 256px (kotak) supaya ringan disimpan
function resizePhoto(file) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file); const img = new Image();
    img.onload = () => {
      const s = Math.min(img.width, img.height), sz = 256;
      const cv = document.createElement('canvas'); cv.width = cv.height = sz;
      cv.getContext('2d').drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, sz, sz);
      URL.revokeObjectURL(url); ok(cv.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); no(new Error('Foto tidak bisa dibaca')); };
    img.src = url;
  });
}
async function savePhoto(dataUrl) {
  const { error } = await sb.from('profiles').update({ avatar_url: dataUrl }).eq('id', myId());
  if (error) return toast(/avatar_url|column|schema/i.test(error.message)
    ? 'Fitur foto belum diaktifkan. Jalankan update-foto.sql di Supabase dulu.' : error.message);
  S.profile.avatar_url = dataUrl;
  toast(dataUrl ? 'Foto disimpan' : 'Foto dihapus');
  await refresh();
}

async function saveBudget(f) {
  if (num(f.amount.value) < 1) return toast('Isi batas anggarannya dulu');
  const { error } = await sb.from('budgets').upsert(
    { family_id: famId(), category: f.category.value, amount: num(f.amount.value) },
    { onConflict: 'family_id,category' });
  if (error) return toast(error.message);
  toast('Anggaran disimpan');
  await refresh();
}

// ----- Bagikan undangan & cadangan data -----
async function shareInvite() {
  const url = location.origin + location.pathname.replace(/index\.html$/, '');
  const text = `Yuk catat keuangan keluarga bareng di HerMoney 💙\n\n1. Buka: ${url}\n2. Daftar akun, pilih "Gabung keluarga"\n3. Masukkan kode undangan: ${S.family?.invite_code}`;
  if (navigator.share) { try { await navigator.share({ title: 'HerMoney', text }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  window.open('https://wa.me/?text=' + encodeURIComponent(text), '_blank', 'noopener');
}

function downloadFile(name, mime, content) {
  const blob = new Blob([content], { type: mime });
  const u = URL.createObjectURL(blob);
  const l = document.createElement('a'); l.href = u; l.download = name;
  document.body.appendChild(l); l.click(); l.remove();
  setTimeout(() => URL.revokeObjectURL(u), 2000);
}

function exportData(kind) {
  const stamp = today();
  if (kind === 'json') {
    const mine = (x) => x.owner_id === null || x.owner_id === undefined || x.owner_id === myId();
    const data = { aplikasi: 'HerMoney', diekspor: new Date().toISOString(), keluarga: S.family?.name,
      rekening: S.accounts.filter(mine), transaksi: S.txns, anggaran: S.budgets };
    downloadFile(`hermoney-cadangan-${stamp}.json`, 'application/json', JSON.stringify(data, null, 2));
  } else {
    const TY = { income: 'Pemasukan', expense: 'Pengeluaran', transfer: 'Transfer', withdrawal: 'Tarik tunai' };
    const q = (v) => '"' + String(v ?? '').replace(/"/g, '""') + '"';
    const head = ['Tanggal', 'Jenis', 'Jumlah', 'Keterangan', 'Kategori', 'Rekening', 'Ke rekening', 'Status', 'Dibagikan', 'Pencatat', 'Sumber'];
    const rows = S.txns.map((t) => [t.txn_date, TY[t.type] || t.type, t.amount, t.description, t.category || '',
      accName(t.account_id), t.to_account_id ? accName(t.to_account_id) : '', t.status === 'pending' ? 'Belum dicatat' : 'Selesai',
      t.visibility === 'shared' ? 'Keluarga' : 'Pribadi', memberName(t.owner_id), t.source === 'email' ? 'Email' : 'Manual']);
    const csv = '\uFEFF' + [head, ...rows].map((r) => r.map(q).join(';')).join('\r\n');
    downloadFile(`hermoney-transaksi-${stamp}.csv`, 'text/csv;charset=utf-8', csv);
  }
  toast('Berkas diunduh');
}

async function deleteTxns(ids) {
  const { error } = await sb.from('transactions').delete().in('id', ids);
  if (error) return toast(error.message);
  toast('Dihapus');
  await refresh();
}

// dialog konfirmasi bergaya aplikasi (pengganti confirm bawaan browser)
function askConfirm(msg, okLabel = 'Hapus', title = 'Yakin?') {
  return new Promise((res) => {
    const d = $('#dlg-confirm'); let yes = false;
    $('#cf-title').textContent = title; $('#cf-msg').textContent = msg; $('#cf-ok').textContent = okLabel;
    const done = () => { d.removeEventListener('close', done); res(yes); };
    d.addEventListener('close', done);
    $('#cf-ok').onclick = () => { yes = true; d.close(); };
    d.showModal();
  });
}

// ================= Event =================
document.addEventListener('click', async (e) => {
  const t = e.target;
  const v = t.closest('[data-view]');
  if (v) { go(v.dataset.view); return window.scrollTo(0, 0); }
  const sc = t.closest('[data-scope]');
  if (sc) { S.scope = sc.dataset.scope; S.page = 1; S.sel.clear(); return render(); }
  const cl = t.closest('[data-classify]');
  if (cl) return openWithdraw(cl.dataset.classify);
  if (!t.closest('.mi.open')) document.querySelectorAll('.mi.open').forEach((x) => x.classList.remove('open'));
  const dr = t.closest('[data-delrow]');
  if (dr) {
    if (await askConfirm('Transaksi ini akan dihapus permanen dan tidak bisa dikembalikan.', 'Hapus', 'Hapus transaksi?')) await deleteTxns([dr.dataset.delrow]);
    return;
  }
  const rw = t.closest('.mi[data-row]');
  if (rw && !t.closest('button,a,input,select')) {
    const was = rw.classList.contains('open');
    document.querySelectorAll('.mi.open').forEach((x) => x.classList.remove('open'));
    if (!was) rw.classList.add('open');
    return;
  }
  const bl = t.closest('[data-bal]');
  if (bl) return openBal(bl.dataset.bal);
  const rvb = t.closest('[data-review]');
  if (rvb) return openEdit(rvb.dataset.review);
  const ed = t.closest('[data-edit]');
  if (ed) return openEdit(ed.dataset.edit);
  if (t.closest('[data-open-add]')) return openAdd();
  const at = t.closest('[data-addtype]');
  if (at) return setAddType(at.dataset.addtype);
  const pg = t.closest('[data-page]');
  if (pg) { S.page = Number(pg.dataset.page); return updateTxnArea(); }
  if (t.closest('[data-eye]')) {
    S.hide = !S.hide;
    try { localStorage.setItem('hm_hide', S.hide ? '1' : '0'); } catch { /* abaikan */ }
    return render();
  }
  if (t.closest('[data-bulkdel]')) {
    if (!(await askConfirm(`${S.sel.size} transaksi terpilih akan dihapus permanen.`, 'Hapus', 'Hapus transaksi?'))) return;
    return deleteTxns([...S.sel]);
  }
  const cf = t.closest('[data-clearf]');
  if (cf) {
    const k = cf.dataset.clearf;
    const dflt = { q: '', range: 'month', cat: '', acc: '', kind: '' };
    if (k === 'all') Object.assign(S.f, dflt); else S.f[k] = dflt[k];
    S.page = 1;
    const set = (id, v) => { const x = document.getElementById(id); if (x) x.value = v; };
    set('f-q', S.f.q); set('f-range', S.f.range); set('f-cat', S.f.cat); set('f-acc', S.f.acc); set('f-kind', S.f.kind);
    return updateTxnArea();
  }
  if (t.closest('[data-clearsel]')) { S.sel.clear(); return updateTxnArea(); }
  if (t.closest('[data-del-edit]')) {
    if (!(await askConfirm('Transaksi ini akan dihapus permanen dan tidak bisa dikembalikan.', 'Hapus', 'Hapus transaksi?'))) return;
    const id = $('#form-edit').txnId.value;
    $('#dlg-edit').close();
    return deleteTxns([id]);
  }
  const db = t.closest('[data-delbudget]');
  if (db) {
    if (!(await askConfirm('Batas anggaran kategori ini akan dihapus.', 'Hapus', 'Hapus anggaran?'))) return;
    const { error } = await sb.from('budgets').delete().eq('id', db.dataset.delbudget);
    if (error) return toast(error.message);
    return refresh();
  }
  const cp = t.closest('[data-copy]');
  if (cp) {
    try { await navigator.clipboard.writeText(cp.dataset.copy); toast('Kode disalin'); }
    catch { toast('Salin manual: ' + cp.dataset.copy); }
    return;
  }
  const cls = t.closest('[data-close]');
  if (cls) return cls.closest('dialog').close();
  if (t.closest('#btn-bell')) {
    const p = S.txns.find((x) => x.status === 'pending' && x.owner_id === myId());
    const r = S.txns.find((x) => x.needs_review && x.owner_id === myId());
    if (p) return openWithdraw(p.id);
    return r ? openEdit(r.id) : toast('Tidak ada pengingat baru');
  }
  if (t.closest('[data-share-invite]')) return shareInvite();
  const ex = t.closest('[data-export]');
  if (ex) return exportData(ex.dataset.export);
  if (t.closest('[data-pick-photo]')) { const fi = $('#photo-file'); if (fi) fi.click(); return; }
  if (t.closest('[data-del-photo]')) return savePhoto(null);
  if (t.closest('#btn-avatar')) return go('pengaturan');
  const pk = t.closest('[data-pick]');
  if (pk) return openPick(pk.dataset.pick);
  const po = t.closest('[data-pick-do]');
  if (po) {
    const [k, v] = po.dataset.pickDo.split(':');
    $('#dlg-pick').close();
    return k === 'theme' ? setMode(v) : k === 'zoom' ? setZoom(Number(v)) : k === 'round' ? setRound(Number(v)) : exportData(v);
  }
  const tm = t.closest('[data-theme-mode]');
  if (tm) return setMode(tm.dataset.themeMode);
  if (t.closest('#btn-theme')) return setMode(isDark() ? 'light' : 'dark');
  if (t.closest('#btn-logout')) return sb.auth.signOut();
  if (t.closest('#btn-signup')) {
    const f = $('#form-login');
    if (!f.email.value || f.password.value.length < 6) return toast('Isi email dan password (min. 6 karakter) dulu');
    const { error } = await sb.auth.signUp({ email: f.email.value, password: f.password.value });
    toast(error ? error.message : 'Akun dibuat. Silakan tekan Masuk.');
  }
});

// pilihan "＋ Tambah kategori baru…" di semua kotak kategori
document.addEventListener('change', (e) => {
  const t = e.target;
  if (!(t.tagName === 'SELECT' && t.name === 'category')) return;
  if (t.value !== '__new') { t.dataset.last = t.value; return; }
  t.value = t.dataset.last || 'Lainnya';
  const f = t.form;
  const kind = f.id === 'form-add' ? ((f.dataset.type || 'expense') === 'income' ? 'income' : 'expense')
    : f.id === 'form-edit' ? ((S.txns.find((x) => x.id === f.txnId.value) || {}).type === 'income' ? 'income' : 'expense') : 'expense';
  S.catTarget = { sel: t, kind };
  const fc = $('#form-cat'); fc.reset();
  $('#cat-kind').textContent = kind === 'income' ? 'Kategori pemasukan baru' : 'Kategori pengeluaran baru';
  $('#dlg-cat').showModal();
  setTimeout(() => fc.name.focus(), 50);
});

document.addEventListener('change', (e) => {
  if (e.target.closest && e.target.closest('#form-add') && (e.target.name === 'shared' || e.target.name === 'account')) syncShare();
});

document.addEventListener('change', async (e) => {
  if (e.target.id !== 'photo-file') return;
  const file = e.target.files && e.target.files[0]; if (!file) return;
  try { await savePhoto(await resizePhoto(file)); } catch (err) { toast(err.message); }
});

document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target;
  const id = f.getAttribute('id');
  if (id === 'form-login') {
    const { error } = await sb.auth.signInWithPassword({ email: f.email.value, password: f.password.value });
    if (error) toast(error.message);
  } else if (id === 'form-onboard') {
    const fd = new FormData(f);
    const isCreate = fd.get('mode') === 'create';
    const { error } = await sb.rpc(isCreate ? 'create_family' : 'join_family', isCreate
      ? { p_name: fd.get('family'), p_my_name: fd.get('name') }
      : { p_code: fd.get('family'), p_my_name: fd.get('name') });
    if (error) return toast(error.message);
    const { data: { session } } = await sb.auth.getSession();
    route(session);
  } else if (id === 'form-add') await saveTxn(f);
  else if (id === 'form-withdraw') await saveWithdraw(f);
  else if (id === 'form-edit') await saveEdit(f);
  else if (id === 'form-account') await saveAccount(f);
  else if (id === 'form-bal') await saveBal(f);
  else if (id === 'form-cat') await saveCat(f);
  else if (id === 'form-budget') await saveBudget(f);
});

document.addEventListener('input', (e) => {
  const t = e.target;
  if (t.matches && t.matches('[data-money]')) {
    const before = t.value, pos = t.selectionStart;
    const digitsLeft = before.slice(0, pos).replace(/\D/g, '').length;
    t.value = fmtNum(before);
    let p = 0, seen = 0;
    while (p < t.value.length && seen < digitsLeft) { if (/\d/.test(t.value[p])) seen++; p++; }
    try { t.setSelectionRange(p, p); } catch {}
  }
  if (t.id === 'f-q') { S.f.q = t.value; S.page = 1; updateTxnArea(); }
  // kategori otomatis saat mengetik keterangan
  if (t.name === 'desc' && t.closest('#form-add')) {
    const f = t.closest('form');
    if (f.category.dataset.manual) return;
    const type = f.dataset.type || 'expense';
    if (type === 'income') {
      const g = guess(t.value);
      f.category.value = catList('income').includes(g) ? g : 'Pemasukan Lain';
    } else {
      const g = guess(t.value);
      f.category.value = catList('expense').includes(g) ? g : 'Lainnya';
    }
  }
});

document.addEventListener('change', (e) => {
  const t = e.target;
  const map = { 'f-range': 'range', 'f-cat': 'cat', 'f-acc': 'acc', 'f-kind': 'kind' };
  if (map[t.id]) { S.f[map[t.id]] = t.value; S.page = 1; return updateTxnArea(); }
  if (t.id === 'month') { S.month = t.value; S.page = 1; return render(); }
  if (t.name === 'category' && t.closest('#form-add')) t.dataset.manual = '1';
  if (t.name === 'mode' && t.closest('#form-withdraw')) syncWd();
  if (t.dataset.sel) {
    if (t.checked) S.sel.add(t.dataset.sel); else S.sel.delete(t.dataset.sel);
    return updateTxnArea();
  }
  if (t.hasAttribute('data-selall')) {
    S.pageOwnIds.forEach((id) => (t.checked ? S.sel.add(id) : S.sel.delete(id)));
    return updateTxnArea();
  }
});

document.addEventListener('visibilitychange', () => { if (!document.hidden && S.profile) refresh(); });

// ================= Mulai =================
document.querySelectorAll('[data-i]').forEach((el) => { el.innerHTML = ic(el.dataset.i); });
applyTheme();
fillMonths();
sb.auth.onAuthStateChange((evt, session) => {
  if (evt === 'TOKEN_REFRESHED') return;
  route(session);
});
