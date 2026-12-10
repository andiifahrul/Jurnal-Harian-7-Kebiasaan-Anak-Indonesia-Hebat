import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Loader2, Pencil, Plus, Sparkles, Trash2, X } from 'lucide-react';
import {
  createQuestion,
  deleteQuestion,
  updateQuestion,
} from '../../lib/journalService';
import { parseQuestionConfig } from '../../lib/questionUtils';

const TYPE_LABELS = {
  single_choice: 'Pilih Satu',
  multi_choice: 'Pilih Banyak',
  text: 'Isian Teks',
};

const SEVEN_HABITS_TEMPLATE = [
  {
    title: '⏰ Bangun Pagi',
    description: 'Jam berapa kamu bangun? Pilih satu.',
    question_type: 'single_choice',
    options: ['⏰ 03.00', '⏰ 03.30', '⏰ 04.00', '⏰ 04.30', '⏰ 05.00', '⏰ 05.30', '⏰ 06.00', '⏰ 06.30', '⏰ 07.00'],
    allow_notes: false,
    is_required: true,
    sort_order: 1,
  },
  {
    title: '🕌 Beribadah',
    description: 'Pilih ibadah yang kamu lakukan hari ini.',
    question_type: 'multi_choice',
    options: ['🕌 Subuh', '🕌 Dzuhur', '🕌 Ashar', '🕌 Maghrib', '🕌 Isya'],
    allow_notes: false,
    is_required: false,
    sort_order: 2,
  },
  {
    title: '🏃 Berolahraga',
    description: 'Pilihan olahraga hari ini.',
    question_type: 'single_choice',
    options: {
      items: ['🏃 Olahraga', '🛋️ Tidak olahraga'],
      per_option_notes: true,
      per_option_note_targets: ['🏃 Olahraga'],
      note_placeholder: 'Jenis olahraga yang dilakukan (opsional)',
      allow_custom: false,
      sub_options: {},
    },
    allow_notes: false,
    is_required: true,
    sort_order: 3,
  },
  {
    title: '🍱 Makan Sehat & Bergizi',
    description: 'Pilihan makanan hari ini.',
    question_type: 'single_choice',
    options: ['🍱 MBG dari sekolah', '🥦 Non MBG / membawa sendiri'],
    allow_notes: true,
    is_required: true,
    sort_order: 4,
  },
  {
    title: '📚 Gemar Belajar',
    description: 'Pilih semua pelajaran yang kamu pelajari. Isi materi untuk setiap pilihan.',
    question_type: 'multi_choice',
    options: {
      items: [
        '🔢 Matematika',
        '📖 Bahasa Indonesia',
        '🔬 IPA',
        '🌍 IPS',
        '🗣️ Bahasa Inggris',
        '🕌 PAI',
        '🏛️ PPKn',
        '⚽ PJOK',
        '🎨 Seni Budaya',
        '🛠️ Prakarya',
        '💻 Informatika',
        '🗺️ Bahasa Daerah',
        '✨ Lainnya',
      ],
      per_option_notes: true,
      note_placeholder: 'Materi yang dipelajari hari ini',
      allow_custom: true,
      sub_options: {
        '🗺️ Bahasa Daerah': {
          label: 'Bahasa daerah yang dipelajari',
          type: 'single_choice',
          items: ['Bahasa Bugis', 'Bahasa Makassar', 'Bahasa Konjo', 'Lainnya'],
        },
      },
    },
    allow_notes: false,
    is_required: false,
    sort_order: 5,
  },
  {
    title: '🤝 Bermasyarakat',
    description: 'Boleh pilih sekolah, rumah, atau keduanya.',
    question_type: 'multi_choice',
    options: ['🏫 Di sekolah', '🏠 Di lingkungan rumah'],
    allow_notes: true,
    is_required: false,
    sort_order: 6,
  },
  {
    title: '🌙 Tidur Cepat',
    description: 'Jam berapa kamu tidur? Pilih satu.',
    question_type: 'single_choice',
    options: [
      '🌙 20.00', '🌙 20.30', '🌙 21.00', '🌙 21.30', '🌙 22.00',
      '🌙 23.00', '🌙 23.30', '🌙 00.00', '🌙 00.30', '🌙 01.00',
      '🌙 01.30', '🌙 02.00', '🌙 02.30', '🌙 03.00', '🌙 03.30',
    ],
    allow_notes: false,
    is_required: true,
    sort_order: 7,
  },
];

export default function ManageQuestionsPanel({
  questions,
  allowedClasses,
  isAdmin,
  onChanged,
}) {
  const [editingId, setEditingId] = useState(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [questionType, setQuestionType] = useState('multi_choice');
  const [optionsText, setOptionsText] = useState('');
  const [perOptionNotes, setPerOptionNotes] = useState(false);
  const [perOptionNoteTargets, setPerOptionNoteTargets] = useState([]);
  const [notePlaceholder, setNotePlaceholder] = useState('Materi yang dipelajari hari ini');
  const [allowCustom, setAllowCustom] = useState(false);
  const [allowNotes, setAllowNotes] = useState(false);
  const [isRequired, setIsRequired] = useState(true);
  const [sortOrder, setSortOrder] = useState(questions.length + 1);
  const [className, setClassName] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);

  const [subOptionsMap, setSubOptionsMap] = useState({});
  const [subParentOpt, setSubParentOpt] = useState('');
  const [subLabel, setSubLabel] = useState('');
  const [subType, setSubType] = useState('single_choice');
  const [subItemsText, setSubItemsText] = useState('');

  const [saving, setSaving] = useState(false);
  const [installingTemplate, setInstallingTemplate] = useState(false);
  const [error, setError] = useState('');

  const parsedMainItems = useMemo(
    () =>
      optionsText
        .split(/[\n,]+/)
        .map((o) => o.trim())
        .filter(Boolean),
    [optionsText]
  );

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setDescription('');
    setQuestionType('multi_choice');
    setOptionsText('');
    setPerOptionNotes(false);
    setPerOptionNoteTargets([]);
    setNotePlaceholder('Materi yang dipelajari hari ini');
    setAllowCustom(false);
    setAllowNotes(false);
    setIsRequired(true);
    setSortOrder(questions.length + 1);
    setClassName('');
    setSubOptionsMap({});
    setSubParentOpt('');
    setSubLabel('');
    setSubType('single_choice');
    setSubItemsText('');
    setShowAdvanced(false);
    setError('');
  };

  const startEdit = (q) => {
    const config = parseQuestionConfig(q);
    setEditingId(q.id);
    setTitle(q.title);
    setDescription(q.description || '');
    setQuestionType(q.question_type);
    setOptionsText(config.items.join('\n'));
    setPerOptionNotes(config.perOptionNotes);
    setPerOptionNoteTargets(config.perOptionNoteTargets || []);
    setNotePlaceholder(config.notePlaceholder || 'Materi yang dipelajari hari ini');
    setAllowCustom(config.allowCustom);
    setSubOptionsMap(config.subOptions || {});
    setSubParentOpt('');
    setSubLabel('');
    setSubType('single_choice');
    setSubItemsText('');
    setAllowNotes(Boolean(q.allow_notes));
    setIsRequired(Boolean(q.is_required));
    setSortOrder(q.sort_order || 1);
    setClassName(q.class_name || '');
    setShowAdvanced(
      config.perOptionNotes ||
        config.allowCustom ||
        Object.keys(config.subOptions || {}).length > 0 ||
        Boolean(q.allow_notes)
    );
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleInstallTemplate = async () => {
    if (
      questions.length > 0 &&
      !window.confirm(
        'Tambahkan 7 pertanyaan standar (7 Kebiasaan Anak Indonesia Hebat) ke daftar pertanyaan Anda?'
      )
    ) {
      return;
    }
    setInstallingTemplate(true);
    setError('');
    try {
      const targetClass = !isAdmin && allowedClasses.length === 1 ? allowedClasses[0] : '';
      for (const item of SEVEN_HABITS_TEMPLATE) {
        await createQuestion({ ...item, class_name: targetClass });
      }
      await onChanged();
    } catch (err) {
      setError(err.message || 'Gagal memasang template.');
    } finally {
      setInstallingTemplate(false);
    }
  };

  const handleAddSubOption = () => {
    if (!subParentOpt) {
      setError('Pilih dulu opsi utama yang ingin diberi sub-pilihan.');
      return;
    }
    const items = subItemsText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (items.length === 0) {
      setError('Isi minimal 1 item sub-pilihan.');
      return;
    }
    setError('');
    setSubOptionsMap((prev) => ({
      ...prev,
      [subParentOpt]: {
        label: subLabel.trim() || `Detail ${subParentOpt}`,
        type: subType,
        items,
      },
    }));
    setSubParentOpt('');
    setSubLabel('');
    setSubItemsText('');
  };

  const handleRemoveSubOption = (parentKey) => {
    setSubOptionsMap((prev) => {
      const next = { ...prev };
      delete next[parentKey];
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Judul pertanyaan wajib diisi.');
      return;
    }
    if (questionType !== 'text' && parsedMainItems.length === 0) {
      setError('Masukkan minimal 1 pilihan jawaban.');
      return;
    }

    const cleanedSubOptions = {};
    Object.entries(subOptionsMap).forEach(([k, v]) => {
      if (parsedMainItems.includes(k)) cleanedSubOptions[k] = v;
    });
    const hasSubOptions = Object.keys(cleanedSubOptions).length > 0;

    const cleanedTargets = perOptionNoteTargets.filter((t) =>
      parsedMainItems.includes(t)
    );

    const optionsPayload =
      questionType === 'text'
        ? []
        : perOptionNotes || allowCustom || hasSubOptions
          ? {
              items: parsedMainItems,
              per_option_notes: perOptionNotes,
              per_option_note_targets: cleanedTargets,
              note_placeholder: notePlaceholder.trim() || 'Materi yang dipelajari hari ini',
              allow_custom: allowCustom,
              sub_options: cleanedSubOptions,
            }
          : parsedMainItems;

    setSaving(true);
    setError('');
    try {
      const payload = {
        title,
        description,
        question_type: questionType,
        options: optionsPayload,
        allow_notes: allowNotes,
        is_required: isRequired,
        sort_order: sortOrder,
        class_name: className,
      };
      if (editingId) {
        await updateQuestion(editingId, payload);
      } else {
        await createQuestion(payload);
      }
      resetForm();
      await onChanged();
    } catch (err) {
      setError(err.message || 'Gagal menyimpan pertanyaan.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (q) => {
    if (!window.confirm(`Hapus pertanyaan "${q.title}"?`)) return;
    try {
      await deleteQuestion(q.id);
      if (editingId === q.id) resetForm();
      await onChanged();
    } catch (err) {
      setError(err.message || 'Gagal menghapus pertanyaan.');
    }
  };

  return (
    <div className="space-y-4">
      {/* Kartu Template Cepat 1-Klik */}
      <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-teal-50 p-4 shadow-sm">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-emerald-900">
              <Sparkles className="h-4 w-4 text-emerald-600" />
              <span>Cara Cepat: Pasang 7 Kebiasaan Anak Indonesia Hebat</span>
            </h2>
            <p className="mt-0.5 text-xs text-emerald-800">
              Otomatis membuat 7 pertanyaan lengkap (Bangun Pagi s.d. Tidur Cepat, termasuk pilihan mapel &amp; sub-pilihan Bahasa Daerah). Anda bisa mengubahnya nanti.
            </p>
          </div>
          <button
            type="button"
            onClick={handleInstallTemplate}
            disabled={installingTemplate}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
          >
            {installingTemplate ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Sparkles className="h-4 w-4" />
            )}
            <span>Pasang 7 Kebiasaan</span>
          </button>
        </div>
      </section>

      {/* Form Buat / Edit Pertanyaan */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              {editingId ? 'Edit Pertanyaan' : 'Buat Pertanyaan Sendiri'}
            </h2>
            <p className="text-xs text-slate-500">
              Isi langkah-langkah di bawah ini untuk menambahkan pertanyaan ke form siswa.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-semibold text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
              Batal
            </button>
          )}
        </div>

        {error && (
          <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Langkah 1 */}
          <div className="space-y-2.5 rounded-xl bg-slate-50 p-3.5">
            <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">
              1. Judul &amp; Petunjuk Pertanyaan
            </p>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul pertanyaan, misal: ⏰ Bangun Pagi"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Petunjuk singkat untuk siswa (opsional), misal: Pilih satu jam bangun."
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
            />
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Urutan
                </label>
                <input
                  type="number"
                  min={1}
                  value={sortOrder}
                  onChange={(e) => setSortOrder(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600">
                  Untuk Kelas
                </label>
                {!isAdmin && allowedClasses.length > 0 ? (
                  <select
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm outline-none focus:border-emerald-500"
                  >
                    <option value="">Semua Kelas</option>
                    {allowedClasses.map((cls) => (
                      <option key={cls} value={cls}>
                        Kelas {cls}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    placeholder="Semua Kelas"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm uppercase outline-none focus:border-emerald-500"
                  />
                )}
              </div>
            </div>
          </div>

          {/* Langkah 2 */}
          <div className="space-y-2.5 rounded-xl bg-slate-50 p-3.5">
            <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-700">
              2. Cara Siswa Menjawab
            </p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'single_choice', label: 'Pilih Satu', desc: '1 jawaban' },
                { id: 'multi_choice', label: 'Pilih Banyak', desc: 'Bisa >1' },
                { id: 'text', label: 'Tulis Teks', desc: 'Ketik bebas' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setQuestionType(t.id)}
                  className={`rounded-xl border p-2.5 text-center transition ${
                    questionType === t.id
                      ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-emerald-300'
                  }`}
                >
                  <p className="text-xs font-bold">{t.label}</p>
                  <p
                    className={`text-[10px] ${
                      questionType === t.id ? 'text-emerald-100' : 'text-slate-400'
                    }`}
                  >
                    {t.desc}
                  </p>
                </button>
              ))}
            </div>

            {questionType !== 'text' && (
              <div className="pt-1">
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Daftar Pilihan (tulis 1 pilihan per baris, atau pisahkan koma)
                </label>
                <textarea
                  rows={4}
                  value={optionsText}
                  onChange={(e) => setOptionsText(e.target.value)}
                  placeholder={'⏰ 04.00\n⏰ 04.30\n⏰ 05.00'}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-500"
                />
              </div>
            )}

            <label className="flex cursor-pointer items-center gap-2 pt-1 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={isRequired}
                onChange={(e) => setIsRequired(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-emerald-600"
              />
              <span>Wajib diisi oleh siswa</span>
            </label>
          </div>

          {/* Pengaturan Lanjutan (Opsional & Tersembunyi agar tidak membingungkan) */}
          {questionType !== 'text' && (
            <div className="rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setShowAdvanced((v) => !v)}
                className="flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <span>Pengaturan Tambahan (Sub-pilihan, Isian Materi, Catatan)</span>
                {showAdvanced ? (
                  <ChevronUp className="h-4 w-4 text-slate-400" />
                ) : (
                  <ChevronDown className="h-4 w-4 text-slate-400" />
                )}
              </button>

              {showAdvanced && (
                <div className="space-y-3 border-t border-slate-200 p-3.5">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={perOptionNotes}
                      onChange={(e) => setPerOptionNotes(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                    />
                    <span>Munculkan kotak isian teks di tiap pilihan yang dipilih</span>
                  </label>

                  {perOptionNotes && (
                    <div className="space-y-2.5 pl-6">
                      <input
                        type="text"
                        value={notePlaceholder}
                        onChange={(e) => setNotePlaceholder(e.target.value)}
                        placeholder="Contoh: Materi yang dipelajari hari ini"
                        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs outline-none focus:border-emerald-500"
                      />

                      {parsedMainItems.length > 0 && (
                        <div className="space-y-1.5 rounded-lg bg-slate-50 p-2.5">
                          <p className="text-[11px] font-bold text-slate-700">
                            Munculkan kotak isian untuk pilihan mana?
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            <button
                              type="button"
                              onClick={() => setPerOptionNoteTargets([])}
                              className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                                perOptionNoteTargets.length === 0
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : 'border-slate-200 bg-white text-slate-600'
                              }`}
                            >
                              Semua Pilihan
                            </button>
                            {parsedMainItems.map((opt) => {
                              const selected = perOptionNoteTargets.includes(opt);
                              return (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() =>
                                    setPerOptionNoteTargets((prev) =>
                                      prev.includes(opt)
                                        ? prev.filter((item) => item !== opt)
                                        : [...prev, opt]
                                    )
                                  }
                                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
                                    selected
                                      ? 'border-emerald-600 bg-emerald-100 text-emerald-900'
                                      : 'border-slate-200 bg-white text-slate-600'
                                  }`}
                                >
                                  {selected ? '✓ ' : ''}
                                  {opt}
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[10px] text-slate-500">
                            {perOptionNoteTargets.length === 0
                              ? 'Aktif untuk semua pilihan yang dipilih siswa.'
                              : `Hanya muncul jika siswa memilih: ${perOptionNoteTargets.join(', ')}`}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={allowCustom}
                      onChange={(e) => setAllowCustom(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                    />
                    <span>Izinkan siswa menulis sendiri jika memilih &quot;Lainnya&quot;</span>
                  </label>

                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={allowNotes}
                      onChange={(e) => setAllowNotes(e.target.checked)}
                      className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                    />
                    <span>Tambahkan kotak catatan umum di bagian bawah</span>
                  </label>

                  {parsedMainItems.length > 0 && (
                    <div className="space-y-2 rounded-xl bg-indigo-50/70 p-3">
                      <p className="text-xs font-bold text-indigo-900">
                        Sub-pilihan untuk Opsi Tertentu (Opsional)
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <select
                          value={subParentOpt}
                          onChange={(e) => setSubParentOpt(e.target.value)}
                          className="rounded-lg border border-indigo-200 bg-white px-2.5 py-2 text-xs"
                        >
                          <option value="">-- Pilih Opsi Utama --</option>
                          {parsedMainItems.map((item) => (
                            <option key={item} value={item}>
                              {item}
                            </option>
                          ))}
                        </select>
                        <select
                          value={subType}
                          onChange={(e) => setSubType(e.target.value)}
                          className="rounded-lg border border-indigo-200 bg-white px-2.5 py-2 text-xs"
                        >
                          <option value="single_choice">Sub-pilihan: Pilih Satu</option>
                          <option value="multi_choice">Sub-pilihan: Pilih Banyak</option>
                        </select>
                        <input
                          type="text"
                          value={subLabel}
                          onChange={(e) => setSubLabel(e.target.value)}
                          placeholder="Judul sub-pilihan (misal: Bahasa daerah)"
                          className="rounded-lg border border-indigo-200 bg-white px-2.5 py-2 text-xs"
                        />
                        <input
                          type="text"
                          value={subItemsText}
                          onChange={(e) => setSubItemsText(e.target.value)}
                          placeholder="Isi sub-pilihan (pisah koma: Bugis, Makassar)"
                          className="rounded-lg border border-indigo-200 bg-white px-2.5 py-2 text-xs"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleAddSubOption}
                        className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-bold text-white"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Pasang Sub-pilihan</span>
                      </button>

                      {Object.entries(subOptionsMap).map(([parentKey, cfg]) => (
                        <div
                          key={parentKey}
                          className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5 text-xs"
                        >
                          <span className="truncate">
                            <strong>{parentKey}</strong> → {cfg.items.join(', ')}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubOption(parentKey)}
                            className="text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60 sm:w-auto"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            <span>{editingId ? 'Simpan Perubahan' : 'Simpan Pertanyaan'}</span>
          </button>
        </form>
      </section>

      {/* Daftar Pertanyaan Aktif */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <h3 className="mb-3 text-base font-extrabold text-slate-900">
          Daftar Pertanyaan Saat Ini ({questions.length})
        </h3>

        {questions.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">
            Belum ada pertanyaan. Klik tombol <strong>&quot;Pasang 7 Kebiasaan&quot;</strong> di atas atau buat pertanyaan sendiri.
          </p>
        ) : (
          <div className="space-y-2.5">
            {questions.map((q) => {
              const cfg = parseQuestionConfig(q);
              return (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                        #{q.sort_order}
                      </span>
                      <h4 className="text-sm font-bold text-slate-900">{q.title}</h4>
                      <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        {TYPE_LABELS[q.question_type]}
                      </span>
                    </div>
                    {q.description && (
                      <p className="text-xs text-slate-500">{q.description}</p>
                    )}
                    {cfg.items.length > 0 && (
                      <p className="truncate text-xs text-slate-600">
                        {cfg.items.join(' · ')}
                      </p>
                    )}
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEdit(q)}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100"
                      title="Edit"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(q)}
                      className="rounded-lg border border-rose-200 bg-white p-2 text-rose-600 hover:bg-rose-50"
                      title="Hapus"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
