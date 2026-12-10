import { Search } from 'lucide-react';
import { getWitaDateString, shiftWitaDate } from '../../lib/dateUtils';

export default function AdminFilterBar({
  availableClasses,
  selectedClass,
  onClassChange,
  startDate,
  endDate,
  onDateRangeChange,
  searchQuery,
  onSearchChange,
}) {
  const today = getWitaDateString();

  const applyPreset = (daysBack) => {
    onDateRangeChange(shiftWitaDate(today, -daysBack), today);
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Filter Kelas
          </label>
          <select
            value={selectedClass}
            onChange={(e) => onClassChange(e.target.value)}
            disabled={availableClasses.length <= 1}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 outline-none focus:border-emerald-500 focus:bg-white disabled:cursor-not-allowed disabled:opacity-75"
          >
            {availableClasses.length > 1 && <option value="ALL">Semua Kelas Diampu</option>}
            {availableClasses.map((cls) => (
              <option key={cls} value={cls}>
                Kelas {cls}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Dari Tanggal
          </label>
          <input
            type="date"
            value={startDate}
            max={endDate}
            onChange={(e) => onDateRangeChange(e.target.value, endDate)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Sampai Tanggal
          </label>
          <input
            type="date"
            value={endDate}
            min={startDate}
            onChange={(e) => onDateRangeChange(startDate, e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600">
            Cari Nama Siswa
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Ketik nama siswa..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
            />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-slate-500">Rentang cepat:</span>
        <button
          type="button"
          onClick={() => applyPreset(0)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
        >
          Hari Ini
        </button>
        <button
          type="button"
          onClick={() => applyPreset(6)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
        >
          7 Hari Terakhir
        </button>
        <button
          type="button"
          onClick={() => applyPreset(29)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
        >
          30 Hari Terakhir
        </button>
      </div>
    </section>
  );
}
