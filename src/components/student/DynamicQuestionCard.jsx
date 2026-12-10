import {
  parseAnswerNotes,
  parseQuestionConfig,
  serializeAnswerNotes,
} from '../../lib/questionUtils';

export default function DynamicQuestionCard({
  index,
  question,
  answer,
  onChange,
  error,
}) {
  const values = answer?.answer_values || [];
  const textVal = answer?.answer_text || '';
  const parsedNotes = parseAnswerNotes(answer?.notes || '');
  const config = parseQuestionConfig(question);
  const options = config.items;

  // Tentukan tata letak grid otomatis berdasarkan panjang teks opsi agar rapi di HP
  const maxLen = options.reduce((max, o) => Math.max(max, o.length), 0);
  const isCompact = maxLen <= 14;
  const gridClass = isCompact
    ? 'grid grid-cols-3 gap-2 sm:grid-cols-5'
    : maxLen <= 24
      ? 'grid grid-cols-2 gap-2 sm:grid-cols-3'
      : 'grid grid-cols-1 gap-2 sm:grid-cols-2';

  const updateNotes = (nextParts) => {
    onChange({
      ...answer,
      question_id: question.id,
      notes: serializeAnswerNotes({ ...parsedNotes, ...nextParts }),
    });
  };

  const handleSingleSelect = (opt) => {
    onChange({
      ...answer,
      question_id: question.id,
      answer_values: [opt],
    });
  };

  const handleMultiToggle = (opt) => {
    const next = values.includes(opt)
      ? values.filter((v) => v !== opt)
      : [...values, opt];
    onChange({
      ...answer,
      question_id: question.id,
      answer_values: next,
    });
  };

  const handleSubToggle = (parentOpt, subOpt, subType) => {
    const current = parsedNotes.subSelections?.[parentOpt] || [];
    const next =
      subType === 'single_choice'
        ? [subOpt]
        : current.includes(subOpt)
          ? current.filter((v) => v !== subOpt)
          : [...current, subOpt];

    updateNotes({
      subSelections: {
        ...parsedNotes.subSelections,
        [parentOpt]: next,
      },
    });
  };

  const isCustomOption = (opt) =>
    config.allowCustom && opt.toLowerCase().includes('lainnya');

  const shouldShowNoteForOption = (opt) =>
    config.perOptionNotes &&
    (config.perOptionNoteTargets.length === 0 ||
      config.perOptionNoteTargets.includes(opt));

  const activeOptionsWithExtras = (
    question.question_type === 'single_choice' ? values.slice(0, 1) : values
  ).filter((opt) => {
    const subCfg = config.subOptions?.[opt];
    const hasSub = subCfg && Array.isArray(subCfg.items) && subCfg.items.length > 0;
    return hasSub || isCustomOption(opt) || shouldShowNoteForOption(opt);
  });

  const numBadge = String(index + 1).padStart(2, '0');

  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-sm sm:p-5">
      <div className="mb-3 flex items-start justify-between gap-2">
        <div className="flex items-start gap-2.5">
          <span className="mt-0.5 inline-flex h-6 min-w-[28px] items-center justify-center rounded-lg bg-emerald-100 px-1.5 text-xs font-extrabold text-emerald-800">
            {numBadge}
          </span>
          <div>
            <h3 className="text-base font-bold leading-snug text-slate-900">
              {question.title}
            </h3>
            {question.description && (
              <p className="mt-0.5 text-xs text-slate-500">{question.description}</p>
            )}
          </div>
        </div>
        {question.is_required && (
          <span className="shrink-0 rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-600">
            Wajib
          </span>
        )}
      </div>

      {(question.question_type === 'single_choice' ||
        question.question_type === 'multi_choice') && (
        <div className={gridClass}>
          {options.map((opt) => {
            const isSingle = question.question_type === 'single_choice';
            const active = isSingle ? values[0] === opt : values.includes(opt);
            return (
              <button
                key={opt}
                type="button"
                onClick={() =>
                  isSingle ? handleSingleSelect(opt) : handleMultiToggle(opt)
                }
                className={`flex min-h-[44px] items-center justify-center rounded-xl border px-2.5 py-2 text-center text-xs font-semibold transition active:scale-[0.97] sm:text-sm ${
                  active
                    ? 'border-emerald-600 bg-emerald-600 text-white shadow-sm'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-emerald-300 hover:bg-emerald-50/60'
                }`}
              >
                <span className="leading-tight">{opt}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Kotak detail/sub-pilihan untuk opsi yang dipilih */}
      {activeOptionsWithExtras.length > 0 && (
        <div className="mt-3 space-y-2.5">
          {activeOptionsWithExtras.map((opt) => {
            const subCfg = config.subOptions?.[opt];
            const hasSub =
              subCfg && Array.isArray(subCfg.items) && subCfg.items.length > 0;
            const selectedSubs = parsedNotes.subSelections?.[opt] || [];
            const hasCustomSubSelected = selectedSubs.some((s) =>
              s.toLowerCase().includes('lainnya')
            );

            return (
              <div
                key={opt}
                className="space-y-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3"
              >
                <p className="text-xs font-bold text-emerald-900">{opt}</p>

                {hasSub && (
                  <div className="space-y-1.5">
                    {subCfg.label && (
                      <p className="text-[11px] font-semibold text-emerald-800">
                        {subCfg.label}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-1.5">
                      {subCfg.items.map((subItem) => {
                        const subActive = selectedSubs.includes(subItem);
                        return (
                          <button
                            key={subItem}
                            type="button"
                            onClick={() => handleSubToggle(opt, subItem, subCfg.type)}
                            className={`min-h-[36px] rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                              subActive
                                ? 'border-emerald-600 bg-emerald-600 text-white'
                                : 'border-emerald-200 bg-white text-slate-700 hover:bg-emerald-100/50'
                            }`}
                          >
                            {subItem}
                          </button>
                        );
                      })}
                    </div>
                    {hasCustomSubSelected && (
                      <input
                        type="text"
                        value={parsedNotes.subCustom?.[opt] || ''}
                        onChange={(e) =>
                          updateNotes({
                            subCustom: {
                              ...parsedNotes.subCustom,
                              [opt]: e.target.value,
                            },
                          })
                        }
                        placeholder={`Tulis ${subCfg.label || 'pilihan'} lainnya...`}
                        className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500"
                      />
                    )}
                  </div>
                )}

                {isCustomOption(opt) && (
                  <input
                    type="text"
                    value={parsedNotes.customLabel}
                    onChange={(e) => updateNotes({ customLabel: e.target.value })}
                    placeholder="Tulis nama pilihan lainnya..."
                    className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500"
                  />
                )}

                {shouldShowNoteForOption(opt) && (
                  <input
                    type="text"
                    value={parsedNotes.perOption[opt] || ''}
                    onChange={(e) =>
                      updateNotes({
                        perOption: {
                          ...parsedNotes.perOption,
                          [opt]: e.target.value,
                        },
                      })
                    }
                    placeholder={`${config.notePlaceholder} — ${opt}`}
                    className="w-full rounded-lg border border-emerald-200 bg-white px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500"
                  />
                )}
              </div>
            );
          })}
        </div>
      )}

      {question.question_type === 'text' && (
        <textarea
          rows={3}
          value={textVal}
          onChange={(e) =>
            onChange({
              ...answer,
              question_id: question.id,
              answer_text: e.target.value,
            })
          }
          placeholder="Tulis jawabanmu di sini..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none focus:border-emerald-500 focus:bg-white"
        />
      )}

      {question.allow_notes && question.question_type !== 'text' && (
        <div className="mt-3">
          <input
            type="text"
            value={parsedNotes.general}
            onChange={(e) => updateNotes({ general: e.target.value })}
            placeholder="Catatan singkat tambahan (opsional)..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-800 outline-none focus:border-emerald-500 focus:bg-white sm:text-sm"
          />
        </div>
      )}

      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </section>
  );
}
