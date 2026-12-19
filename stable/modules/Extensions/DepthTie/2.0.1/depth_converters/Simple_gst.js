/**
 * Конвертер глубины GST (двоичный файл станции) в текст .depth.
 *
 * Контракт конвертеров DepthTie: Validation_Depth(текст, байты) -> bool, Convert_Depth(текст, байты) -> текст .depth
 * («TIME<TAB>DEPTH», строки «чч:мм:сс:ммм<TAB>глубина»). Байты — ArrayBuffer всего файла; скрипт файлы не читает и не пишет.
 *
 * Формат GST: по смещению 824 — дата начала записи OLE (double, little-endian: дни от 30.12.1899, дробная часть — время суток
 * по часам станции); с 848 байта — глубина в метрах (float, little-endian), отсчёт раз в секунду.
 */

const DATE_OFFSET = 824;
const DATA_OFFSET = 848;
const VALUE_SIZE = 4;
const STEP_MS = 1000;
const MS_PER_DAY = 86400000;
const MIN_OLE_DAYS = 29221;     // 01.01.1980 — отсекает чужие двоичные файлы
const MAX_OLE_DAYS = 73051;     // 01.01.2100
const DEPTH_DIGITS = 3;

/** Журнал в консоль программы. */
function LOG(message) {
    console.log('"Simple_gst.js" -> ' + message);
}

/** Дата начала записи (дни OLE) или NaN, если файл не похож на GST. */
function oleStart(bytes) {
    if (!(bytes instanceof ArrayBuffer) || bytes.byteLength < DATA_OFFSET || (bytes.byteLength - DATA_OFFSET) % VALUE_SIZE !== 0)
        return NaN;
    const days = new DataView(bytes).getFloat64(DATE_OFFSET, true);
    return (Number.isFinite(days) && days >= MIN_OLE_DAYS && days <= MAX_OLE_DAYS) ? days : NaN;
}

/** Время суток «чч:мм:сс:ммм». */
function timeText(msOfDay) {
    const ms = ((msOfDay % MS_PER_DAY) + MS_PER_DAY) % MS_PER_DAY;
    const pad = (value, size) => String(value).padStart(size, '0');
    return pad(Math.floor(ms / 3600000), 2) + ':' + pad(Math.floor(ms / 60000) % 60, 2) + ':'
        + pad(Math.floor(ms / 1000) % 60, 2) + ':' + pad(ms % 1000, 3);
}

/** Файл подходит: размер и дата начала как у GST. */
export function Validation_Depth(text, bytes) {
    const valid = !Number.isNaN(oleStart(bytes));
    LOG("Validation: " + valid);
    return valid;
}

/** Перевод в текст .depth: время суток станции от начала записи с шагом 1 с. */
export function Convert_Depth(text, bytes) {
    const days = oleStart(bytes);
    const view = new DataView(bytes);
    let ms = Math.round((days - Math.floor(days)) * MS_PER_DAY);
    let depth = "TIME\tDEPTH\t\n";
    for (let offset = DATA_OFFSET; offset < bytes.byteLength; offset += VALUE_SIZE, ms += STEP_MS)
        depth += timeText(ms) + "\t" + view.getFloat32(offset, true).toFixed(DEPTH_DIGITS) + "\t\n";
    LOG("Convert: " + (bytes.byteLength - DATA_OFFSET) / VALUE_SIZE + " points");
    return depth;
}
