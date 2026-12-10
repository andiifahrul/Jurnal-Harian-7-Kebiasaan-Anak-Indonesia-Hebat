import { SPORT_OPTIONS } from '../../lib/constants';

export default function HabitSport({ status, notes, onStatusChange, onNotesChange, error }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-sky-600">03 🏃 KEBIASAAN KETIGA</span>
          <h3 className="text-base font-bold text-slate-900">Berolahraga</h3>
        </div>
        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600">
          Wajib
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {SPORT_OPTIONS.map((opt) => {
          const active = status === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onStatusChange(opt.value)}
              className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                active
                  ? 'border-sky-600 bg-sky-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-sky-300 hover:bg-sky-50'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      {status === 'olahraga' && (
        <div className="mt-3">
          <label className="mb-1 block text-xs font-medium text-slate-600">
            Catatan jenis olahraga (opsional)
          </label>
          <input
            type="text"
            value={notes}
            onChange={(e) => onNotesChange(e.target.value)}
            placeholder="Contoh: Lari pagi 15 menit, senam, atau main bola"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-sky-500 focus:bg-white"
          />
        </div>
      )}
      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </section>
  );
}
