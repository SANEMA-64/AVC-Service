/** Функция вывода лога на экран */
function LOG(message) {
    const now = new Date();
    console.log(`${now.toTimeString().split(' ')[0]}:${String(now.getMilliseconds()).padStart(3, '0')} : "Oman_for_gst.js" -> ${message}`);
}

/** Проверка валидности входного файла */
export function Validation_Depth(data) {
    if (!data || typeof data !== 'string' || data.trim() === '') {
        LOG("Validation: (1) false - пустой или неверный вход");
        return false;
    }

    // Универсальный сплит для Windows/Unix
    const lines = data.split(/\r?\n/).filter(l => l.trim() !== '');
    if (lines.length === 0) {
        LOG("Validation: (2) false - нет данных");
        return false;
    }

    // Регулярка для формата: HH:mm:ss<TAB>число<TAB>число
    // Время: часы 00-23, минуты/секунды 00-59
    // Глубина: опционально с минусом, целое или дробное с . или ,
    const pattern = /^([01]?\d|2[0-3]):([0-5]?\d):([0-5]?\d)\t-?\d+([.,]\d+)?\t-?\d+([.,]\d+)?$/;

    const firstLine = lines[0].trim();
    if (pattern.test(firstLine)) {
        LOG("Validation: true");
        return true;
    }
    LOG("Validation: (3) false - неверный формат: " + firstLine);
    return false;
}

/** Форматирование времени HH:mm:ss → HH:mm:ss:000 */
function formatTimeWithMs(timeStr) {
    const parts = timeStr.split(':');
    if (parts.length !== 3) return null;

    const hh = parts[0].padStart(2, '0');
    const mm = parts[1].padStart(2, '0');
    const ss = parts[2].padStart(2, '0');

    return `${hh}:${mm}:${ss}:000`;
}

/** Конвертация файла в формат TIME\tDEPTH */
export function Convert_Depth(data) {
    let output = "TIME\tDEPTH\n";

    const result = data.split(/\r?\n/)
        .filter(line => line.trim() !== '')           // Убираем пустые строки
        .map(line => {
            const cols = line.trim().split('\t');
            if (cols.length < 2) return null;         // Защита от битых строк

            const timeStr = cols[0].trim();
            const depthStr = cols[1].trim().replace(/,/g, '.'); // Нормализуем десятичный разделитель

            const formattedTime = formatTimeWithMs(timeStr);
            if (!formattedTime) return null;

            return `${formattedTime}\t${depthStr}`;
        })
        .filter(Boolean)                               // Удаляем null/undefined
        .join('\n');

    output += result + '\n';
    LOG("Convert Complete!!!");
    return output;
}