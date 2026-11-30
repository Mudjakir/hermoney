// HerMoney: laporan keuangan bulanan (tampil di layar, bisa disimpan sebagai PDF lewat Cetak)
// Modul ini murni tampilan: semua data dihitung di app.js lalu dikirim ke sini.

const BLN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rp = (n) => (Number(n) < 0 ? '- ' : '') + 'Rp ' + Math.abs(Math.round(Number(n) || 0)).toLocaleString('id-ID');
const short = (n) => {
  n = Math.abs(Number(n) || 0);
  if (n >= 1e9) return (n / 1e9).toFixed(1).replace('.0', '').replace('.', ',') + ' M';
  if (n >= 1e6) return (n / 1e6).toFixed(1).replace('.0', '').replace('.', ',') + ' jt';
  if (n >= 1e3) return Math.round(n / 1e3) + ' rb';
  return String(Math.round(n));
};
const ymLabel = (ym) => BLN[+ym.slice(5) - 1] + ' ' + ym.slice(0, 4);
const ymShift = (ym, d) => { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + d, 1)).toISOString().slice(0, 7); };
const dmy = (iso) => { const [y, m, d] = iso.split('-'); return d + '/' + m + '/' + y.slice(2); };

const PALETTE = ['#2f6df6', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6', '#06b6d4', '#ec4899'];
const GREY = '#94a3b8';

const CSS = `
#rpt{position:fixed;inset:0;z-index:9999;background:#e8edf5;overflow:auto;-webkit-overflow-scrolling:touch;color:#0f172a;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
#rpt *{box-sizing:border-box}
#rpt .rp-bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:8px;flex-wrap:wrap;justify-content:space-between;padding:10px 14px;background:#0f1d3f;color:#fff}
#rpt .rp-bar button{font:inherit;border:0;border-radius:10px;padding:9px 14px;cursor:pointer;font-weight:600}
#rpt .rp-nav{display:flex;align-items:center;gap:6px}
#rpt .rp-nav button{background:rgba(255,255,255,.14);color:#fff;padding:8px 12px}
#rpt .rp-nav b{min-width:128px;text-align:center;font-size:14px}
#rpt .rp-pdf{background:#2f6df6;color:#fff}
#rpt .rp-x{background:rgba(255,255,255,.14);color:#fff}
#rpt .rp-hint{max-width:794px;margin:12px auto 0;padding:0 14px;font-size:12.5px;color:#475569}
#rpt .sheet{max-width:794px;margin:12px auto 28px;background:#fff;border-radius:6px;padding:34px 34px 28px;box-shadow:0 6px 28px rgba(15,23,42,.14)}
#rpt h1{margin:0;font-size:24px;letter-spacing:-.3px}
#rpt h2{margin:22px 0 4px;font-size:16px}
#rpt .sub{color:#64748b;font-size:13px;margin-top:3px}
#rpt .lead{margin:14px 0 0;padding:14px 16px;border-radius:12px;background:#eef4ff;border:1px solid #d6e4ff;font-size:15px;line-height:1.55}
#rpt .lead.bad{background:#fff1f1;border-color:#fcd0d0}
#rpt .lead.good{background:#ecfdf3;border-color:#bfeccf}
#rpt .kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:14px}
#rpt .kpi{border:1px solid #e2e8f0;border-radius:12px;padding:12px 14px}
#rpt .kpi small{display:block;color:#64748b;font-size:12px}
#rpt .kpi b{display:block;font-size:17px;margin-top:3px}
#rpt .kpi.in b{color:#1d4ed8}#rpt .kpi.out b{color:#dc2626}#rpt .kpi.net b.pos{color:#059669}#rpt .kpi.net b.neg{color:#dc2626}
#rpt .why{margin:2px 0 10px;color:#64748b;font-size:12.5px;line-height:1.5}
#rpt .donut{display:flex;gap:22px;align-items:center;flex-wrap:wrap}
#rpt .leg{flex:1;min-width:220px}
#rpt .lg{display:flex;align-items:center;gap:8px;padding:5px 0;font-size:13.5px;border-bottom:1px dashed #e2e8f0}
#rpt .lg i{width:11px;height:11px;border-radius:3px;flex:none}
#rpt .lg span{flex:1}#rpt .lg em{font-style:normal;color:#64748b;width:38px;text-align:right}#rpt .lg b{width:112px;text-align:right}
#rpt .bud{margin:9px 0}
#rpt .bud-t{display:flex;justify-content:space-between;gap:8px;font-size:13.5px}
#rpt .trk{height:11px;background:#e8edf5;border-radius:99px;overflow:hidden;margin-top:5px}
#rpt .trk i{display:block;height:100%;border-radius:99px}
#rpt .st{font-size:12px;margin-top:3px}
#rpt .ok{color:#059669}#rpt .warn{color:#b45309}#rpt .over{color:#dc2626}
#rpt table{width:100%;border-collapse:collapse;font-size:12.5px}
#rpt th{text-align:left;color:#64748b;font-weight:600;padding:6px 6px;border-bottom:1.5px solid #cbd5e1}
#rpt td{padding:6px;border-bottom:1px solid #eef2f7;vertical-align:top}
#rpt td.r,#rpt th.r{text-align:right;white-space:nowrap}
#rpt .tips{margin-top:20px;padding:14px 16px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12.5px;line-height:1.6;color:#334155}
#rpt .foot{margin-top:18px;color:#94a3b8;font-size:11.5px;text-align:center}
#rpt .empty{color:#64748b;font-size:13.5px;padding:8px 0}
#rpt .brk{break-before:page;page-break-before:always}
@media (max-width:640px){#rpt .sheet{margin:8px 0 20px;border-radius:0;padding:22px 16px}#rpt .kpis{grid-template-columns:1fr}#rpt .lg b{width:96px}}
@media print{
  @page{size:A4;margin:12mm}
  html{zoom:1!important}
  body>*:not(#rpt){display:none!important}
  html,body{background:#fff!important;height:auto!important;overflow:visible!important}
  #rpt{position:static!important;inset:auto!important;overflow:visible!important;background:#fff!important}
  #rpt .rp-bar,#rpt .rp-hint{display:none!important}
  #rpt .sheet{box-shadow:none!important;margin:0!important;max-width:none!important;padding:0!important;border-radius:0!important}
  #rpt .kpi,#rpt .lead,#rpt .bud,#rpt .tips,#rpt tr{break-inside:avoid;page-break-inside:avoid}
  #rpt *{-webkit-print-color-adjust:exact;print-color-adjust:exact}
}`;

function donut(cats, total) {
  if (!cats.length) return '';
  const R = 70, C = 2 * Math.PI * R;
  let acc = 0;
  const arcs = cats.map((c) => {
    const len = total ? (c.value / total) * C : 0;
    const el = `<circle cx="100" cy="100" r="${R}" fill="none" stroke="${c.color}" stroke-width="30" stroke-dasharray="${len.toFixed(2)} ${(C - len).toFixed(2)}" stroke-dashoffset="${(-acc).toFixed(2)}" transform="rotate(-90 100 100)"/>`;
    acc += len; return el;
  }).join('');
  return `<svg viewBox="0 0 200 200" width="190" height="190" role="img" aria-label="Diagram lingkaran pengeluaran per kategori">
    <circle cx="100" cy="100" r="${R}" fill="none" stroke="#e8edf5" stroke-width="30"/>${arcs}
    <text x="100" y="94" text-anchor="middle" font-size="11" fill="#64748b">Total keluar</text>
    <text x="100" y="114" text-anchor="middle" font-size="15" font-weight="700" fill="#0f172a">${esc(short(total))}</text></svg>`;
}

function bars(months) {
  const W = 520, H = 230, L = 40, B = 30, T = 24, plotH = H - B - T;
  const max = Math.max(1, ...months.flatMap((m) => [m.income, m.expense]));
  const step = (W - L - 10) / months.length, bw = Math.min(26, step / 3);
  const grid = [0, 0.5, 1].map((f) => {
    const y = T + plotH - plotH * f;
    return `<line x1="${L}" x2="${W - 6}" y1="${y}" y2="${y}" stroke="#e2e8f0"/><text x="${L - 6}" y="${y + 4}" text-anchor="end" font-size="11" fill="#94a3b8">${short(max * f)}</text>`;
  }).join('');
  const cols = months.map((m, i) => {
    const x0 = L + step * i + step / 2;
    const hi = (m.income / max) * plotH, he = (m.expense / max) * plotH;
    return `<rect x="${x0 - bw - 2}" y="${T + plotH - hi}" width="${bw}" height="${hi}" rx="4" fill="#3b82f6"/>
      <rect x="${x0 + 2}" y="${T + plotH - he}" width="${bw}" height="${he}" rx="4" fill="#ef4444"/>
      ${m.income ? `<text x="${x0 - bw / 2 - 2}" y="${T + plotH - hi - 4}" text-anchor="middle" font-size="11" fill="#1d4ed8">${short(m.income)}</text>` : ''}
      ${m.expense ? `<text x="${x0 + bw / 2 + 2}" y="${T + plotH - he - 4}" text-anchor="middle" font-size="11" fill="#dc2626">${short(m.expense)}</text>` : ''}
      <text x="${x0}" y="${H - 10}" text-anchor="middle" font-size="12.5" fill="${m.current ? '#0f172a' : '#64748b'}" font-weight="${m.current ? 700 : 400}">${esc(m.label)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Diagram batang pemasukan dan pengeluaran 6 bulan terakhir">${grid}${cols}</svg>
    <div style="display:flex;gap:16px;font-size:12.5px;color:#475569;margin-top:2px"><span><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:#3b82f6;margin-right:6px"></i>Uang masuk</span><span><i style="display:inline-block;width:11px;height:11px;border-radius:3px;background:#ef4444;margin-right:6px"></i>Uang keluar</span></div>`;
}

// data: lihat reportData() di app.js
export function reportHtml(d) {
  const net = d.income - d.expense;
  const rate = d.income > 0 ? Math.round((net / d.income) * 100) : null;
  const hasData = d.income > 0 || d.expense > 0;

  // kalimat ringkas untuk awam
  let leadCls = '', lead;
  if (!hasData) lead = `Belum ada transaksi tercatat pada ${ymLabel(d.ym)}.`;
  else if (net < 0) { leadCls = 'bad'; lead = `Pada ${ymLabel(d.ym)}, uang yang keluar <b>${rp(d.expense)}</b> lebih besar dari uang yang masuk <b>${rp(d.income)}</b>. Artinya tabungan berkurang <b>${rp(-net)}</b>.`; }
  else { leadCls = rate >= 20 ? 'good' : ''; lead = `Pada ${ymLabel(d.ym)}, uang masuk <b>${rp(d.income)}</b> dan uang keluar <b>${rp(d.expense)}</b>. Yang tersisa <b>${rp(net)}</b>${rate !== null ? ` (${rate}% dari pemasukan)` : ''}.`; }

  const notes = [];
  if (hasData && rate !== null) {
    notes.push(rate < 0 ? 'Kondisi: <b>defisit</b>. Coba kurangi pengeluaran yang bisa ditunda.'
      : rate < 10 ? 'Kondisi: <b>sisa tipis</b>. Idealnya menyisihkan sekitar 20% pemasukan.'
      : rate < 20 ? 'Kondisi: <b>cukup baik</b>. Sedikit lagi mencapai target menabung 20%.'
      : 'Kondisi: <b>sangat baik</b>. Sudah di atas target menabung 20%.');
  }
  if (d.cats[0] && d.expense > 0) notes.push(`Pengeluaran terbesar: <b>${esc(d.cats[0].name)}</b> (${Math.round((d.cats[0].value / d.expense) * 100)}% dari seluruh pengeluaran).`);
  if (d.prevExpense > 0 && d.expense > 0) {
    const ch = Math.round(((d.expense - d.prevExpense) / d.prevExpense) * 100);
    notes.push(ch === 0 ? 'Pengeluaran sama dengan bulan lalu.' : `Dibanding bulan lalu, pengeluaran <b>${ch > 0 ? 'naik' : 'turun'} ${Math.abs(ch)}%</b> (${rp(d.prevExpense)} menjadi ${rp(d.expense)}).`);
  }
  if (d.expense > 0 && d.days > 0) notes.push(`Rata-rata belanja sekitar <b>${rp(d.expense / d.days)}</b> per hari.`);

  // donat (maks 6 + lainnya)
  const top = d.cats.slice(0, 6).map((c, i) => ({ ...c, color: PALETTE[i] }));
  const rest = d.cats.slice(6).reduce((s, c) => s + c.value, 0);
  if (rest > 0) top.push({ name: 'Lainnya', value: rest, color: GREY });
  const legend = top.map((c) => `<div class="lg"><i style="background:${c.color}"></i><span>${esc(c.name)}</span><em>${d.expense ? Math.round((c.value / d.expense) * 100) : 0}%</em><b>${rp(c.value)}</b></div>`).join('');

  const buds = d.budgets.length
    ? d.budgets.map((b) => {
      const pct = b.amount ? Math.round((b.spent / b.amount) * 100) : 0;
      const col = pct >= 100 ? '#ef4444' : pct >= 80 ? '#f59e0b' : '#10b981';
      const cls = pct >= 100 ? 'over' : pct >= 80 ? 'warn' : 'ok';
      const txt = pct >= 100 ? `Terlampaui ${rp(b.spent - b.amount)}` : pct >= 80 ? `Hampir habis, sisa ${rp(b.amount - b.spent)}` : `Aman, sisa ${rp(b.amount - b.spent)}`;
      return `<div class="bud"><div class="bud-t"><b>${esc(b.category)}</b><span>${rp(b.spent)} dari ${rp(b.amount)} (${pct}%)</span></div><div class="trk"><i style="width:${Math.min(100, Math.max(pct, 1))}%;background:${col}"></i></div><div class="st ${cls}">${txt}</div></div>`;
    }).join('')
    : '<div class="empty">Belum ada anggaran. Pasang di menu Anggaran supaya pengeluaran lebih terkontrol.</div>';

  const topTx = d.top.length
    ? `<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="r">Jumlah</th></tr></thead><tbody>${d.top.map((t) => `<tr><td>${dmy(t.date)}</td><td>${esc(t.desc)}</td><td>${esc(t.cat)}</td><td class="r">${rp(t.amount)}</td></tr>`).join('')}</tbody></table>`
    : '<div class="empty">Belum ada pengeluaran.</div>';

  const accs = d.accounts.length
    ? `<table><tbody>${d.accounts.map((a) => `<tr><td>${esc(a.name)}</td><td class="r"><b>${rp(a.balance)}</b></td></tr>`).join('')}<tr><td><b>Total</b></td><td class="r"><b>${rp(d.accounts.reduce((s, a) => s + a.balance, 0))}</b></td></tr></tbody></table>`
    : '<div class="empty">Tidak ada rekening.</div>';

  const rows = d.txns.map((t) => `<tr><td>${dmy(t.date)}</td><td>${esc(t.desc)}</td><td>${esc(t.cat)}</td><td>${esc(t.acc)}</td><td class="r" style="color:${t.income ? '#1d4ed8' : '#dc2626'}">${t.income ? '+ ' : '- '}${rp(t.amount).replace('- ', '')}</td></tr>`).join('');

  return `<div class="sheet">
    <h1>Laporan Keuangan ${esc(ymLabel(d.ym))}</h1>
    <div class="sub">${esc(d.scopeLabel)} · dibuat ${esc(d.madeAt)}</div>
    <div class="lead ${leadCls}">${lead}</div>
    <div class="kpis">
      <div class="kpi in"><small>Uang masuk</small><b>${rp(d.income)}</b></div>
      <div class="kpi out"><small>Uang keluar</small><b>${rp(d.expense)}</b></div>
      <div class="kpi net"><small>Sisa bulan ini</small><b class="${net >= 0 ? 'pos' : 'neg'}">${rp(net)}</b></div>
    </div>
    ${notes.length ? `<ul style="margin:12px 0 0;padding-left:18px;font-size:13.5px;line-height:1.7">${notes.map((n) => `<li>${n}</li>`).join('')}</ul>` : ''}

    <h2>1. Uang keluar dipakai untuk apa?</h2>
    <p class="why">Makin besar irisan, makin besar uang yang dipakai untuk kategori itu.</p>
    ${top.length ? `<div class="donut">${donut(top, d.expense)}<div class="leg">${legend}</div></div>` : '<div class="empty">Belum ada pengeluaran bulan ini.</div>'}

    <h2>2. Naik atau turun dalam 6 bulan?</h2>
    <p class="why">Batang biru adalah uang masuk, batang merah uang keluar. Idealnya biru lebih tinggi dari merah.</p>
    ${bars(d.months)}

    <h2>3. Anggaran: masih aman?</h2>
    <p class="why">Hijau berarti aman, kuning hampir habis, merah sudah melewati batas.${d.budgetNote ? ' ' + esc(d.budgetNote) : ''}</p>
    ${buds}

    <h2>4. Pengeluaran terbesar bulan ini</h2>
    ${topTx}

    <h2>5. Saldo rekening saat ini</h2>
    ${accs}

    <div class="tips"><b>Cara membaca laporan ini</b><br>
      Uang masuk adalah gaji dan pemasukan lain. Uang keluar adalah belanja dan pembayaran. "Sisa" adalah selisihnya, itulah yang bisa ditabung. Tarik tunai dihitung sebagai pengeluaran sampai Anda mencatat ke mana uangnya dipakai. Transfer antar rekening sendiri tidak dihitung sebagai pengeluaran.</div>

    <h2 class="brk">6. Daftar semua transaksi ${esc(ymLabel(d.ym))}</h2>
    ${rows ? `<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th>Rekening</th><th class="r">Jumlah</th></tr></thead><tbody>${rows}</tbody></table>${d.truncated ? `<p class="why">Hanya ${d.txns.length} transaksi terbaru yang ditampilkan.</p>` : ''}` : '<div class="empty">Tidak ada transaksi.</div>'}
    <div class="foot">HerMoney · laporan ini dibuat otomatis dari catatan Anda</div>
  </div>`;
}

// tampilkan laporan layar penuh. getData(ym) mengembalikan data bulan itu.
export function showReport(getData, startYm, minYm, maxYm) {
  let el = document.getElementById('rpt');
  if (el) el.remove();
  if (!document.getElementById('rpt-css')) {
    const st = document.createElement('style'); st.id = 'rpt-css'; st.textContent = CSS; document.head.appendChild(st);
  }
  el = document.createElement('div'); el.id = 'rpt';
  document.body.appendChild(el);
  let ym = startYm;
  const prevOverflow = document.documentElement.style.overflow;
  document.documentElement.style.overflow = 'hidden';

  const draw = () => {
    el.innerHTML = `
      <div class="rp-bar">
        <button class="rp-x" data-rp="close">Tutup</button>
        <div class="rp-nav"><button data-rp="prev" aria-label="Bulan sebelumnya"${ym <= minYm ? ' disabled style="opacity:.4"' : ''}>‹</button><b>${esc(ymLabel(ym))}</b><button data-rp="next" aria-label="Bulan berikutnya"${ym >= maxYm ? ' disabled style="opacity:.4"' : ''}>›</button></div>
        <button class="rp-pdf" data-rp="pdf">Simpan sebagai PDF</button>
      </div>
      <div class="rp-hint">Ketuk <b>Simpan sebagai PDF</b>, lalu pada jendela cetak pilih <b>Simpan sebagai PDF</b> (Android: pilih printer "Save as PDF", iPhone: ketuk Bagikan lalu Simpan ke Berkas).</div>
      ${reportHtml(getData(ym))}`;
    el.scrollTop = 0;
  };
  const close = () => { el.remove(); document.documentElement.style.overflow = prevOverflow; document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-rp]'); if (!b || b.disabled) return;
    const a = b.dataset.rp;
    if (a === 'close') close();
    else if (a === 'prev' && ym > minYm) { ym = ymShift(ym, -1); draw(); }
    else if (a === 'next' && ym < maxYm) { ym = ymShift(ym, 1); draw(); }
    else if (a === 'pdf') { const t = document.title; document.title = 'HerMoney-Laporan-' + ym; window.print(); setTimeout(() => { document.title = t; }, 800); }
  });
  document.addEventListener('keydown', onKey);
  draw();
}
