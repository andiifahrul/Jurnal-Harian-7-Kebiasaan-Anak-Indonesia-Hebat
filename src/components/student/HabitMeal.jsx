import { MEAL_OPTIONS } from '../../lib/constants';

export default function HabitMeal({ mealType, notes, onMealTypeChange, onNotesChange, error }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-lime-600">04 🍱 KEBIASAAN KEEMPAT</span>
          <h3 className="text-base font-bold text-slate-900">Makan Sehat & Bergizi</h3>
        </div>
        <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600">
          Wajib
        </span>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {MEAL_OPTIONS.map((opt) => {
          const active = mealType === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onMealTypeChange(opt.value)}
              className={`rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                active
                  ? 'border-lime-600 bg-lime-600 text-white shadow-sm'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-lime-300 hover:bg-lime-50'
              }`}
            >
              {opt.label}
            </button>
          );
        })}
      </div>

      <div className="mt-3">
        <label className="mb-1 block text-xs font-medium text-slate-600">
          Catatan menu makanan singkat (opsional)
        </label>
        <input
          type="text"
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Contoh: Nasi, ikan goreng, sayur bayam, dan buah pisang"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-lime-500 focus:bg-white"
        />
      </div>
      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </section>
  );
}
