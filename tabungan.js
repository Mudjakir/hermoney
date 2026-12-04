// Meowney: logika murni fitur Tabungan (tanpa akses jaringan, mudah diuji).
// Semua tanggal berupa teks 'YYYY-MM-DD' dalam waktu setempat (WITA), sama seperti txn_date di aplikasi.

export const PAYDAY = 10;               // gaji masuk rekening tanggal 10
export const PAY_BEFORE = 2;            // email bisa datang 8–11: jendela = tanggal 8 sampai 11
export const PAY_AFTER = 1;

const pad = (n) => String(n).padStart(2, '0');
const dayNum = (s) => Math.floor(Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10)) / 864e5);
export const addDays = (s, n) => new Date((dayNum(s) + n) * 864e5).toISOString().slice(0, 10);
export const localDate = (iso) => new Date(Date.parse(iso) + 8 * 3600e3).toISOString().slice(0, 10);

export const isSalary = (t) => t.type === 'income' && t.category === 'Gaji' && t.status === 'ok';

// progres = setoran terkonfirmasi - penarikan terkonfirmasi (rekaman 'rejected' dan 'voided' tidak dihitung)
export function progress(entries) {
  let p = 0;
  for (const e of entries) {
    if (e.status !== 'confirmed') continue;
    p += (e.kind === 'withdrawal' ? -1 : 1) * Number(e.amount);
  }
  return Math.max(0, p);
}

// Gajian dianggap sudah masuk bulan itu bila ada pemasukan Gaji pada tanggal 8–11
function salaryDone(P, txns) {
  const lo = addDays(P, -PAY_BEFORE), hi = addDays(P, PAY_AFTER);
  return txns.some((t) => isSalary(t) && t.txn_date >= lo && t.txn_date <= hi);
}

// Jumlah gajian yang masih akan datang sampai tanggal target (termasuk gajian bulan ini bila belum masuk)
export function paydaysLeft(today, target, txns, payday = PAYDAY) {
  if (!target || target < today) return 0;
  let y = +today.slice(0, 4), m = +today.slice(5, 7), n = 0;
  const ty = +target.slice(0, 4), tm = +target.slice(5, 7);
  for (let guard = 0; guard < 600 && (y < ty || (y === ty && m <= tm)); guard++) {
    const P = `${y}-${pad(m)}-${pad(payday)}`;
    const stillAhead = P >= today || P >= addDays(today, -PAY_AFTER);   // 11 masih dalam jendela jika slip belum terbaca
    if (P <= target && stillAhead && !salaryDone(P, txns)) n++;
    if (++m > 12) { m = 1; y++; }
  }
  return n;
}

// Rekomendasi = sisa target ÷ gajian tersisa (dibulatkan ke atas ke rupiah penuh agar target tercapai).
// usePayday=false berarti tidak ada jadwal gajian untuk tujuan ini: jangan mengarang angka.
export function recommend(goal, entries, today, txns, usePayday = true) {
  const done = progress(entries);
  const target = Number(goal.target_amount);
  const remaining = Math.max(0, target - done);
  if (remaining <= 0) return { state: 'reached', remaining: 0, paydays: 0, amount: 0, done, target };
  if (goal.target_date < today) return { state: 'overdue', remaining, paydays: 0, amount: 0, done, target };
  if (!usePayday) return { state: 'nopayday', remaining, paydays: 0, amount: 0, done, target };
  const paydays = paydaysLeft(today, goal.target_date, txns);
  if (!paydays) return { state: 'nopaydayleft', remaining, paydays: 0, amount: 0, done, target };
  return { state: 'ok', remaining, paydays, amount: Math.ceil(remaining / paydays), done, target };
}

// Kandidat dari transaksi: TIDAK mengubah progres sebelum dikonfirmasi pengguna.
//  deposit    : transfer internal masuk ke rekening tujuan, atau pemasukan ke rekening tujuan
//  withdrawal : pengeluaran / transfer keluar / tarik tunai dari rekening tujuan
// Dikecualikan: transaksi yang sudah dikonfirmasi ke tujuan mana pun (anti hitung ganda), yang sudah ditolak untuk tujuan ini,
// milik pasangan, belum selesai (pending), lebih lama dari tujuan dibuat, atau di masa depan.
export function candidates(goal, allEntries, txns, myId, today) {
  const start = localDate(goal.created_at);
  const taken = new Set(allEntries.filter((e) => e.txn_id && e.status === 'confirmed').map((e) => e.txn_id));
  const rejected = new Set(allEntries.filter((e) => e.txn_id && e.goal_id === goal.id && e.status === 'rejected').map((e) => e.txn_id));
  const out = [];
  for (const t of txns) {
    if (t.owner_id !== myId || t.status !== 'ok') continue;
    if (t.txn_date < start || t.txn_date > today) continue;
    if (taken.has(t.id) || rejected.has(t.id)) continue;
    let kind = null, internal = false;
    if (t.type === 'transfer' && t.to_account_id === goal.account_id) { kind = 'deposit'; internal = true; }
    else if (t.type === 'income' && t.account_id === goal.account_id) kind = 'deposit';
    else if (t.account_id === goal.account_id && ['expense', 'transfer', 'withdrawal'].includes(t.type)) {
      kind = 'withdrawal'; internal = t.type === 'transfer';
    }
    if (!kind) continue;
    out.push({ txn: t, kind, internal, uncertain: !!t.needs_review });
  }
  // kemungkinan transaksi yang sama tercatat dua kali (mis. email + catatan manual): nominal, tanggal, jenis sama
  const seen = {};
  out.forEach((c) => { const k = `${c.kind}|${c.txn.amount}|${c.txn.txn_date}`; (seen[k] = seen[k] || []).push(c); });
  Object.values(seen).forEach((g) => { if (g.length > 1) g.forEach((c) => { c.maybeDup = true; }); });
  return out.sort((a, b) => (a.txn.txn_date < b.txn.txn_date ? 1 : -1));
}

// Berapa tujuan lain (pada rekening yang sama) yang juga cocok dengan transaksi ini
export function sharedMatches(goals, txnId, allEntries, txns, myId, today) {
  return goals.filter((g) => candidates(g, allEntries, txns, myId, today).some((c) => c.txn.id === txnId));
}

export const validUrl = (s) => {
  if (!s) return true;
  try { const u = new URL(s); return u.protocol === 'https:' || u.protocol === 'http:'; } catch { return false; }
};
