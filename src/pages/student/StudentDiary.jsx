import { useEffect, useState } from 'react';
import { getMyDiary, updateDiaryLog, submitDiary } from '../../services/diaries.service.js';

export default function StudentDiary() {
  const [state, setState] = useState({ loading: true, application: null, logs: [], error: '', ok: '' });

  function load() {
    setState((s) => ({ ...s, loading: true, error: '' }));
    getMyDiary()
      .then((data) => setState({ loading: false, application: data.application, logs: data.logs || [], error: '', ok: '' }))
      .catch((err) => setState({ loading: false, application: null, logs: [], error: err.message, ok: '' }));
  }

  useEffect(() => { load(); }, []);

  async function save(log) {
    try {
      await updateDiaryLog(log._id, { workSummary: log.workSummary, learnings: log.learnings, department: log.department, logDate: log.logDate });
      setState((s) => ({ ...s, ok: `Gün ${log.dayNumber} kaydedildi.`, error: '' }));
    } catch (err) {
      setState((s) => ({ ...s, error: err.message, ok: '' }));
    }
  }

  async function submit() {
    if (!state.application?._id) return;
    try {
      await submitDiary(state.application._id);
      setState((s) => ({ ...s, ok: 'Defter teslim edildi.', error: '' }));
      load();
    } catch (err) {
      setState((s) => ({ ...s, error: err.message }));
    }
  }

  if (state.loading) return <div className="text-muted">Yükleniyor…</div>;
  if (state.error && !state.application) return <div className="border border-crimson/30 bg-[#fff7f7] px-4 py-3 text-crimson">{state.error}</div>;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="m-0 text-[1.125rem] font-semibold text-ink">Staj defteri</h2>
          <p className="mt-1 mb-0 text-[0.8125rem] text-muted">30 iş günü kaydını doldurup teslim edin.</p>
        </div>
        <button type="button" className="btn-primary" onClick={submit}>Defteri teslim et</button>
      </div>
      {state.error && <div className="border border-crimson/30 bg-[#fff7f7] px-3 py-2 text-[0.875rem] text-crimson">{state.error}</div>}
      {state.ok && <div className="border border-turquoise/40 bg-pinned px-3 py-2 text-[0.875rem] text-navy">{state.ok}</div>}

      <div className="space-y-3">
        {state.logs.map((log, idx) => (
          <div key={log._id} className="bg-surface border border-line px-4 py-4">
            <div className="mb-3 flex items-center justify-between gap-3">
              <div className="font-medium text-ink">Gün {log.dayNumber} <span className="mono-data ml-2 text-muted">{log.logDate || 'tarih girilmedi'}</span></div>
              <button type="button" className="text-[0.875rem] font-medium text-blue underline-offset-4 hover:text-navy" onClick={() => save(log)}>Kaydet</button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block text-[0.8125rem]">
                <span className="mb-1 block text-muted">Yapılan iş</span>
                <textarea className="field-input min-h-[72px]" value={log.workSummary || ''} onChange={(e) => {
                  const v = e.target.value; setState((s) => { const logs=[...s.logs]; logs[idx]={...logs[idx], workSummary:v}; return {...s, logs}; });
                }} />
              </label>
              <label className="block text-[0.8125rem]">
                <span className="mb-1 block text-muted">Öğrenilenler</span>
                <textarea className="field-input min-h-[72px]" value={log.learnings || ''} onChange={(e) => {
                  const v = e.target.value; setState((s) => { const logs=[...s.logs]; logs[idx]={...logs[idx], learnings:v}; return {...s, logs}; });
                }} />
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
