import { addDoc, collection, deleteDoc, doc, getDocs, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

export const PROCESSES = ['PI', 'PI~Assy', 'Cell 검사', '전류 검사', '구동 검사'];

export const DEFECTS = {
  'PI': ['Particle', 'Scratch', 'Bubble', 'Pin Hole', 'Mura', '기타'],
  'PI~Assy': ['Particle', 'Scratch', 'Align 불량', 'Crack', 'Mura', '기타'],
  'Cell 검사': ['Particle', 'Bubble', 'Seal Crack', 'Spacer', 'Mura', '기타'],
  '전류 검사': ['Open', 'Short', 'Leakage', 'Contact 불량', '기타'],
  '구동 검사': ['Bright', 'Dark', 'Open', 'Short', 'Mura', '기타']
};

export async function createYieldRecord(payload, user) {
  const inputQty = Number(payload.inputQty || 0);
  const goodQty = Number(payload.goodQty || 0);
  const badQty = Math.max(inputQty - goodQty, 0);
  const yieldRate = inputQty > 0 ? goodQty / inputQty : 0;

  const record = {
    round: payload.round?.trim() || '',
    lot: payload.lot?.trim() || '',
    process: payload.process,
    inputQty,
    goodQty,
    badQty,
    yieldRate,
    defects: payload.defects || {},
    memo: payload.memo || '',
    createdBy: user?.email || '',
    createdAt: serverTimestamp(),
    createdAtText: new Date().toLocaleString('ko-KR')
  };

  return addDoc(collection(db, 'yieldRecords'), record);
}

export async function getYieldRecords() {
  const q = query(collection(db, 'yieldRecords'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function deleteYieldRecord(id) {
  return deleteDoc(doc(db, 'yieldRecords', id));
}
