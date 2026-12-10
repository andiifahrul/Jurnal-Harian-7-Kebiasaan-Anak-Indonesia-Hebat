/**
 * Mengurai field `options` (JSONB) dari tabel journal_questions.
 * Mendukung format lama (array string) maupun format objek dengan konfigurasi per-opsi & sub-pilihan.
 */
export function parseQuestionConfig(question) {
  const raw = question?.options;
  if (Array.isArray(raw)) {
    return {
      items: raw,
      perOptionNotes: false,
      perOptionNoteTargets: [],
      notePlaceholder: 'Materi / detail yang dipelajari...',
      allowCustom: false,
      subOptions: {},
    };
  }
  if (raw && typeof raw === 'object') {
    return {
      items: Array.isArray(raw.items) ? raw.items : [],
      perOptionNotes: Boolean(raw.per_option_notes),
      perOptionNoteTargets: Array.isArray(raw.per_option_note_targets)
        ? raw.per_option_note_targets
        : [],
      notePlaceholder: raw.note_placeholder || 'Materi / detail yang dipelajari...',
      allowCustom: Boolean(raw.allow_custom),
      subOptions:
        raw.sub_options && typeof raw.sub_options === 'object' ? raw.sub_options : {},
    };
  }
  return {
    items: [],
    perOptionNotes: false,
    perOptionNoteTargets: [],
    notePlaceholder: 'Materi / detail yang dipelajari...',
    allowCustom: false,
    subOptions: {},
  };
}

/**
 * Mengurai field `notes` (TEXT) dari journal_answers.
 * Mendukung teks biasa maupun JSON { general, perOption, customLabel, subSelections, subCustom }.
 */
export function parseAnswerNotes(notesRaw) {
  if (!notesRaw || typeof notesRaw !== 'string') {
    return {
      general: '',
      perOption: {},
      customLabel: '',
      subSelections: {},
      subCustom: {},
    };
  }
  const trimmed = notesRaw.trim();
  if (trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (
        parsed &&
        typeof parsed === 'object' &&
        ('perOption' in parsed ||
          'general' in parsed ||
          'customLabel' in parsed ||
          'subSelections' in parsed ||
          'subCustom' in parsed)
      ) {
        return {
          general: parsed.general || '',
          perOption:
            parsed.perOption && typeof parsed.perOption === 'object' ? parsed.perOption : {},
          customLabel: parsed.customLabel || '',
          subSelections:
            parsed.subSelections && typeof parsed.subSelections === 'object'
              ? parsed.subSelections
              : {},
          subCustom:
            parsed.subCustom && typeof parsed.subCustom === 'object' ? parsed.subCustom : {},
        };
      }
    } catch {
      // Fallback ke teks biasa
    }
  }
  return {
    general: notesRaw,
    perOption: {},
    customLabel: '',
    subSelections: {},
    subCustom: {},
  };
}

export function serializeAnswerNotes({
  general = '',
  perOption = {},
  customLabel = '',
  subSelections = {},
  subCustom = {},
}) {
  const hasPerOption = Object.values(perOption).some((v) => v && v.trim());
  const hasCustom = Boolean(customLabel && customLabel.trim());
  const hasSubSel = Object.values(subSelections).some(
    (arr) => Array.isArray(arr) && arr.length > 0
  );
  const hasSubCustom = Object.values(subCustom).some((v) => v && v.trim());

  if (!hasPerOption && !hasCustom && !hasSubSel && !hasSubCustom) {
    return general || '';
  }
  return JSON.stringify({
    general: general || '',
    perOption,
    customLabel: customLabel || '',
    subSelections,
    subCustom,
  });
}
