export function downloadCsv(records) {
  const headers = ['등록일','차수','LOT','공정','투입수량','양품수','불량수','수율','불량항목','메모','등록자'];
  const rows = records.map(r => [
    r.createdAtText || '', r.round, r.lot, r.process, r.inputQty, r.goodQty, r.badQty,
    `${((r.yieldRate || 0) * 100).toFixed(2)}%`,
    Object.entries(r.defects || {}).map(([k,v]) => `${k}:${v}`).join(' / '),
    r.memo || '', r.createdBy || ''
  ]);
  const csv = [headers, ...rows].map(row => row.map(v => `"${String(v ?? '').replaceAll('"','""')}"`).join(',')).join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `TDC_Yield_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
