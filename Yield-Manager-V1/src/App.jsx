import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import { auth, provider } from './firebase/config';
import { createYieldRecord, DEFECTS, deleteYieldRecord, getYieldRecords, PROCESSES } from './services/yieldService';
import { downloadCsv } from './utils/csv';
import './style.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [activeProcess, setActiveProcess] = useState(PROCESSES[0]);
  const [form, setForm] = useState({ round: '', lot: '', process: PROCESSES[0], inputQty: '', goodQty: '', defects: {}, memo: '' });

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  useEffect(() => { if (user) load(); }, [user]);

  async function load() {
    setLoading(true);
    try { setRecords(await getYieldRecords()); }
    finally { setLoading(false); }
  }

  function setDefect(name, value) {
    setForm(prev => ({ ...prev, defects: { ...prev.defects, [name]: Number(value || 0) } }));
  }

  async function save() {
    if (!form.round || !form.lot || !form.inputQty || !form.goodQty) return alert('차수, LOT, 투입수량, 양품수를 입력하세요.');
    setLoading(true);
    try {
      await createYieldRecord(form, user);
      setForm({ round: '', lot: '', process: form.process, inputQty: '', goodQty: '', defects: {}, memo: '' });
      await load();
      alert('저장 완료');
    } catch (e) {
      alert('저장 오류: ' + e.message);
    } finally { setLoading(false); }
  }

  const filtered = useMemo(() => records.filter(r => {
    const matchText = JSON.stringify(r).toLowerCase().includes(keyword.toLowerCase());
    const matchProcess = activeProcess === '전체' || r.process === activeProcess;
    return matchText && matchProcess;
  }), [records, keyword, activeProcess]);

  const dashboard = useMemo(() => {
    const totalInput = filtered.reduce((s,r)=>s+Number(r.inputQty||0),0);
    const totalGood = filtered.reduce((s,r)=>s+Number(r.goodQty||0),0);
    const avgYield = totalInput ? totalGood / totalInput : 0;
    const defectSum = {};
    filtered.forEach(r => Object.entries(r.defects || {}).forEach(([k,v]) => defectSum[k] = (defectSum[k] || 0) + Number(v || 0)));
    const topDefects = Object.entries(defectSum).sort((a,b)=>b[1]-a[1]).slice(0,5);
    return { totalInput, totalGood, totalBad: totalInput-totalGood, avgYield, topDefects };
  }, [filtered]);

  if (!user) return <div className="login"><h1>TDC Yield Management System</h1><p>Google 계정으로 로그인하세요.</p><button onClick={() => signInWithPopup(auth, provider)}>Google 로그인</button></div>;

  const defectList = DEFECTS[form.process] || [];
  const calcBad = Math.max(Number(form.inputQty || 0) - Number(form.goodQty || 0), 0);
  const calcYield = Number(form.inputQty || 0) > 0 ? Number(form.goodQty || 0) / Number(form.inputQty || 0) : 0;

  return <div className="app">
    <header><h1>TYMS</h1><div>{user.email} <button onClick={() => signOut(auth)}>로그아웃</button></div></header>

    <section className="cards">
      <div className="card"><b>총 투입</b><span>{dashboard.totalInput.toLocaleString()}</span></div>
      <div className="card"><b>총 양품</b><span>{dashboard.totalGood.toLocaleString()}</span></div>
      <div className="card"><b>총 불량</b><span>{dashboard.totalBad.toLocaleString()}</span></div>
      <div className="card"><b>평균 수율</b><span>{(dashboard.avgYield*100).toFixed(2)}%</span></div>
    </section>

    <main className="grid">
      <section className="panel">
        <h2>공정 입력</h2>
        <label>공정<select value={form.process} onChange={e=>setForm({...form, process:e.target.value, defects:{}})}>{PROCESSES.map(p=><option key={p}>{p}</option>)}</select></label>
        <label>차수<input value={form.round} onChange={e=>setForm({...form, round:e.target.value})} placeholder="예: 25차" /></label>
        <label>LOT<input value={form.lot} onChange={e=>setForm({...form, lot:e.target.value})} placeholder="LOT 번호" /></label>
        <label>투입수량<input type="number" value={form.inputQty} onChange={e=>setForm({...form, inputQty:e.target.value})}/></label>
        <label>양품수<input type="number" value={form.goodQty} onChange={e=>setForm({...form, goodQty:e.target.value})}/></label>
        <div className="calc"><b>불량수</b> {calcBad} / <b>수율</b> {(calcYield*100).toFixed(2)}%</div>
        <h3>불량 항목</h3>
        <div className="defects">{defectList.map(d=><label key={d}>{d}<input type="number" min="0" value={form.defects[d] || ''} onChange={e=>setDefect(d,e.target.value)} /></label>)}</div>
        <label>비고<textarea value={form.memo} onChange={e=>setForm({...form, memo:e.target.value})}/></label>
        <button className="primary" onClick={save} disabled={loading}>{loading ? '처리 중...' : '저장'}</button>
      </section>

      <section className="panel">
        <h2>불량 TOP5</h2>
        {dashboard.topDefects.length ? dashboard.topDefects.map(([k,v])=><div className="bar" key={k}><span>{k}</span><div><i style={{width: `${Math.min(v*8,100)}%`}}></i></div><b>{v}</b></div>) : <p>데이터 없음</p>}
      </section>
    </main>

    <section className="panel">
      <div className="toolbar"><h2>조회 / 검색 / 정렬</h2><input placeholder="차수, LOT, 공정 검색" value={keyword} onChange={e=>setKeyword(e.target.value)} /> <select value={activeProcess} onChange={e=>setActiveProcess(e.target.value)}><option>전체</option>{PROCESSES.map(p=><option key={p}>{p}</option>)}</select><button onClick={load}>새로고침</button><button onClick={()=>downloadCsv(filtered)}>CSV 다운로드</button></div>
      <table><thead><tr><th>등록일</th><th>차수</th><th>LOT</th><th>공정</th><th>투입</th><th>양품</th><th>불량</th><th>수율</th><th>불량 항목</th><th>비고</th><th>삭제</th></tr></thead><tbody>{filtered.map(r=><tr key={r.id}><td>{r.createdAtText}</td><td>{r.round}</td><td>{r.lot}</td><td>{r.process}</td><td>{r.inputQty}</td><td>{r.goodQty}</td><td>{r.badQty}</td><td>{((r.yieldRate||0)*100).toFixed(2)}%</td><td>{Object.entries(r.defects||{}).filter(([,v])=>Number(v)>0).map(([k,v])=>`${k}:${v}`).join(' / ')}</td><td>{r.memo}</td><td><button onClick={async()=>{ if(confirm('삭제할까요?')) { await deleteYieldRecord(r.id); load(); }}}>삭제</button></td></tr>)}</tbody></table>
    </section>
  </div>;
}
