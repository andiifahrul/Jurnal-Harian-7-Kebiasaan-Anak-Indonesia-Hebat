const WITA_TIMEZONE = 'Asia/Makassar';

/**
 * Mengembalikan tanggal hari ini dalam format YYYY-MM-DD sesuai zona waktu WITA (Asia/Makassar).
 */
export function getWitaDateString(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: WITA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return `${map.year}-${map.month}-${map.day}`;
}

/**
 * Mengembalikan tanggal berbahasa Indonesia lengkap (contoh: "Selasa, 8 Desember 2026") sesuai WITA.
 */
export function formatIndonesianDate(dateInput = new Date()) {
  const date =
    typeof dateInput === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(dateInput)
      ? new Date(`${dateInput}T12:00:00+08:00`)
      : new Date(dateInput);

  return new Intl.DateTimeFormat('id-ID', {
    timeZone: WITA_TIMEZONE,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

/**
 * Mengembalikan format tanggal singkat DD/MM/YYYY untuk tabel dan Excel.
 */
export function formatShortDate(dateString) {
  if (!dateString) return '-';
  const [y, m, d] = dateString.split('-');
  if (!y || !m || !d) return dateString;
  return `${d}/${m}/${y}`;
}

/**
 * Menghitung daftar tanggal (YYYY-MM-DD) inklusif antara startDate dan endDate.
 */
export function getDatesInRange(startDate, endDate) {
  if (!startDate || !endDate) return [];
  const dates = [];
  const current = new Date(`${startDate}T00:00:00+08:00`);
  const end = new Date(`${endDate}T00:00:00+08:00`);
  while (current <= end) {
    dates.push(getWitaDateString(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
}

/**
 * Menggeser tanggal YYYY-MM-DD sebanyak deltaDays.
 */
export function shiftWitaDate(dateString, deltaDays) {
  const base = new Date(`${dateString}T12:00:00+08:00`);
  base.setDate(base.getDate() + deltaDays);
  return getWitaDateString(base);
}
