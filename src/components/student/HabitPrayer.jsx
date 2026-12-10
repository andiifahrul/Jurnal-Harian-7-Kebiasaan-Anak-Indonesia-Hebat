import { PRAYERS } from '../../lib/constants';

export default function HabitPrayer({ selected, onChange }) {
  const togglePrayer = (prayer) => {
    if (selected.includes(prayer)) {
      onChange(selected.filter((p) => p !== prayer));
    } else {
      onChange([...selected, prayer]);
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-emerald-600">02 🕌 KEBIASAAN KEDUA</span>
          <h3 className="text-base font-bold text-slate-900">Beribadah</h3>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
          Bisa pilih lebih dari 1
        </span>
      </div>
      <p className="mb-3 text-xs text-slate-500">Pilih ibadah wajib yang sudah kamu laksanakan hari ini:</p>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {PRAYERS.map((prayer) => {
          const active = selected.includes(prayer);
          return (
            <button
              key={prayer}
              type="button"
              onClick={() => togglePrayer(prayer)}
              className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                active
                  ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50'
              }`}
            >
              <span>{active ? '✓' : '○'}</span>
              <span>{prayer}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
