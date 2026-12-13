// Meowney: logika murni pengingat tarik tunai (tanpa jaringan, mudah diuji).
// Tarik tunai ke dompet = uang pindah ke Dompet Tunai. Pengingat bertanya "dipakai buat apa?" sampai pengeluaran
// dari dompet itu tercatat sebesar penarikannya, atau pemilik menandai "jangan ingatkan lagi".
// Aturan: maksimal 3 pengingat per penarikan: 30 menit, 3 jam, 24 jam setelah dicatat.
// Catatan: pengingat TIDAK membuat transaksi, jadi saldo tunai tidak pernah terhitung dua kali.

export const CASH_STEPS_MIN = [30, 180, 1440];
export const CASH_SHOW_HOURS = 72;     // di aplikasi, pengingat tampil sampai 72 jam

const ms = (iso) => Date.parse(iso);

// Berapa dari tiap penarikan yang sudah tercatat dipakai. Pengeluaran dari dompet yang sama dialokasikan
// berurutan (yang terlama lebih dulu), dan hanya pengeluaran yang dicatat SESUDAH penarikan yang dihitung.
export function cashUsage(withdrawals, txns) {
  const exps = txns
    .filter((t) => t.type === 'expense' && t.status === 'ok' && t.created_at)
    .map((t) => ({ owner: t.owner_id, acc: t.account_id, at: ms(t.created_at), rem: Number(t.amount) }))
    .sort((a, b) => a.at - b.at);
  const out = {};
  [...withdrawals].sort((a, b) => ms(a.created_at) - ms(b.created_at)).forEach((w) => {
    let need = Number(w.amount);
    for (const e of exps) {
      if (need <= 0) break;
      if (e.rem <= 0 || e.owner !== w.owner_id || e.acc !== w.to_account_id || e.at <= ms(w.created_at)) continue;
      const take = Math.min(need, e.rem); e.rem -= take; need -= take;
    }
    out[w.id] = Number(w.amount) - need;
  });
  return out;
}

// Penarikan milik sendiri yang masih menunggu dicatat pemakaiannya
export function cashOpen(txns, myId, nowMs, maxHours = CASH_SHOW_HOURS) {
  const ws = txns.filter((t) => t.owner_id === myId && t.type === 'withdrawal' && t.status === 'ok' && t.to_account_id
    && t.created_at && !t.cash_done && nowMs - ms(t.created_at) <= maxHours * 3600e3 && nowMs >= ms(t.created_at));
  const used = cashUsage(ws, txns);
  return ws.filter((w) => used[w.id] < Number(w.amount))
    .map((w) => ({ w, used: used[w.id], left: Number(w.amount) - used[w.id] }))
    .sort((a, b) => ms(a.w.created_at) - ms(b.w.created_at));
}

// Tahap pengingat yang sudah jatuh tempo (0 = belum ada, 1..3)
export const cashStage = (createdAt, nowMs) => CASH_STEPS_MIN.filter((m) => (nowMs - ms(createdAt)) / 60000 >= m).length;
