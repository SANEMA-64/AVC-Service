/**
 * Конвертер глубины Alend (текстовый файл станции) в текст .depth.
 *
 * Контракт конвертеров DepthTie: Validation_Depth(текст, байты) -> bool, Convert_Depth(текст, байты) -> текст .depth
 * («TIME<TAB>DEPTH», строки «чч:мм:сс:ммм<TAB>глубина»). Байты — ArrayBuffer всего файла (здесь не нужны: формат текстовый);
 * скрипт файлы не читает и не пишет.
 *
 * Формат Alend: записи «Номер Дата Время Глубина», напр. «30127 27.08.2026 2:10:00,000 -1,792».
 */

/** Функция вывода лога на экран */
function LOG(message) {
    const now = new Date();
    const time = now.toTimeString().split(' ')[0];
    const ms = String(now.getMilliseconds()).padStart(3, '0');

    console.log(`${time}:${ms} : "Alend.js" -> ${message}`);
}

/** Подготовка входных данных: убираем BOM, приводим к строке */
function prepareData(data) {
    if (data === null || data === undefined) {
        return '';
    }

    return String(data).replace(/^\uFEFF/, '');
}

/** Форматирование времени в HH:mm:ss:SSS */
function formatTimeWithMs(dateStr, timeStr) {
    if (!dateStr || !timeStr) {
        return null;
    }

    const match = String(timeStr).match(/^(\d{1,2}):(\d{2}):(\d{2})(?:[,.](\d{1,3}))?$/);

    if (!match) {
        return null;
    }

    const hours = match[1].padStart(2, '0');
    const minutes = match[2];
    const seconds = match[3];
    const milliseconds = (match[4] || '000').padEnd(3, '0').slice(0, 3);

    // Текущий формат: только время
    return `${hours}:${minutes}:${seconds}:${milliseconds}`;

    // Если в будущем понадобится дата вместе со временем,
    // закомментируйте строку выше и раскомментируйте строку ниже:
    // return `${dateStr} ${hours}:${minutes}:${seconds}:${milliseconds}`;
}

/** Проверка валидности входного файла */
export function Validation_Depth(data, bytes) {
    const text = prepareData(data).trim();

    if (!text) {
        LOG("Validation: (1) false - пустой или неверный вход");
        return false;
    }

    // Ищем хотя бы одну запись вида:
    // Номер Дата Время Глубина
    // Пример:
    // 30127 27.08.2026 2:10:00,000 -1,792
    //
    // Важно:
    // - час может быть 1 или 2 цифры;
    // - миллисекунды могут быть через запятую или точку;
    // - глубина может быть отрицательной и дробной.
    const pattern =
        /\d+\s+\d{2}\.\d{2}\.\d{4}\s+\d{1,2}:\d{2}:\d{2}(?:[,.]\d{1,3})?\s+-?\d+(?:[.,]\d+)?/;

    if (pattern.test(text)) {
        LOG("Validation: true");
        return true;
    }

    const preview = text.slice(0, 200).replace(/\s+/g, ' ');
    LOG(`Validation: (2) false - не найдено корректных данных. Начало файла: ${preview}`);

    return false;
}

/** Конвертация файла в формат TIME\tDEPTH */
export function Convert_Depth(data, bytes) {
    const text = prepareData(data);

    const output = ["TIME\tDEPTH"];

    // Регулярное выражение вытаскивает:
    // 1 - дату
    // 2 - время
    // 3 - глубину
    //
    // Номер записи не сохраняем, но используем его как признак начала записи.
    //
    // Такой парсер не зависит от того, сколько пробелов/табов между колонками.
    // Также он нормально переживает склеенные строки вида:
    // -367,382814122 26.08.2026 ...
    // где конец предыдущей строки и номер следующей записи случайно "слиплись".
    const rowPattern =
        /\d+\s+(\d{2}\.\d{2}\.\d{4})\s+(\d{1,2}:\d{2}:\d{2}(?:[,.]\d{1,3})?)\s+(-?\d+(?:[.,]\d+)?)/g;

    let match;
    let parsedCount = 0;

    while ((match = rowPattern.exec(text)) !== null) {
        const dateStr = match[1];
        const timeStr = match[2];
        const depthStr = match[3];

        const formattedTime = formatTimeWithMs(dateStr, timeStr);

        if (!formattedTime) {
            continue;
        }

        const normalizedDepth = depthStr.replace(/,/g, '.');

        output.push(`${formattedTime}\t${normalizedDepth}`);
        parsedCount++;
    }

    LOG(`Convert Complete!!! Parsed rows: ${parsedCount}`);

    return output.join('\n') + '\n';
}
