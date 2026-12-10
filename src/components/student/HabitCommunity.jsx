import { COMMUNITY_OPTIONS } from '../../lib/constants';

export default function HabitCommunity({ activities, onChange }) {
  const getActivity = (location) =>
    activities.find((a) => a.location_type === location);

  const toggleLocation = (location) => {
    if (getActivity(location)) {
      onChange(activities.filter((a) => a.location_type !== location));
    } else {
      onChange([...activities, { location_type: location, activity_notes: '' }]);
    }
  };

  const updateNotes = (location, value) => {
    onChange(
      activities.map((a) =>
        a.location_type === location ? { ...a, activity_notes: value } : a
      )
    );
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <span className="text-xs font-bold text-teal-600">06 🤝 KEBIASAAN KEENAM</span>
          <h3 className="text-base font-bold text-slate-900">Bermasyarakat</h3>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
          Bisa pilih keduanya
        </span>
      </div>
      <p className="mb-3 text-xs text-slate-500">
        Di mana kamu melakukan kegiatan kebaikan/sosial hari ini?
      </p>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {COMMUNITY_OPTIONS.map((opt) => {
          const entry = getActivity(opt.value);
          const checked = Boolean(entry);
          return (
            <div
              key={opt.value}
              className={`rounded-xl border p-3 transition ${
                checked
                  ? 'border-teal-400 bg-teal-50/70'
                  : 'border-slate-200 bg-slate-50 hover:border-teal-200'
              }`}
            >
              <label className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleLocation(opt.value)}
                  className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                />
                <span className="text-sm font-semibold text-slate-800">{opt.label}</span>
              </label>

              {checked && (
                <div className="mt-2.5 pl-6">
                  <input
                    type="text"
                    value={entry.activity_notes || ''}
                    onChange={(e) => updateNotes(opt.value, e.target.value)}
                    placeholder="Catatan kegiatan singkat (opsional)..."
                    className="w-full rounded-lg border border-teal-200 bg-white px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-teal-500"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
