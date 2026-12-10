import { SLEEP_TIMES } from '../../lib/constants';

export default function HabitSleep({ value, onChange, error }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-violet-600">07 🌙 KEBIASAAN KETUJUH</span>
          <h3 className="text-base font-bold text-slate-900">Tidur Cepat</h3>
        </div>
        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600">
          Wajib
        </span>
      </div>
      <p className="mb-3 text-xs text-slate-500">Jam berapa rencanamu tidur malam ini (atau jam tidur semalam)?</p>

      <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
        {SLEEP_TIMES.map((time) => {
          const active = value === time;
          return (
            <button
              key={time}
              type="button"
              onClick={() => onChange(time)}
              className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                active
                  ? 'border-violet-600 bg-violet-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-violet-300 hover:bg-violet-50'
              }`}
            >
              {time}
            </button>
          );
        })}
      </div>
      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </section>
  );
}
