/** Функция вывода лога на экран */
function LOG(message){
    let Now = new Date();
    console.log(Now.toTimeString() + ":" + Now.getMilliseconds() + ' : "Oman.js" -> ' + message);
}

/** Проверка валидности метода конвертации к данному файлу глубины */
export function Validation_Depth(depth) {
    if (!depth || depth.trim() === '') {
        LOG("Validation: (1) false - пустой вход");
        return false;
    }

    const lines = depth.split(/\r?\n/).filter(l => l.trim() !== '');
    if (lines.length === 0) {
        LOG("Validation: (2) false - нет данных");
        return false;
    }

    const timeValuePattern = /^([01]?\d|2[0-3]):([0-5]?\d):([0-5]?\d)\t-?\d+([.,]\d+)?$/;
    const firstLine = lines[0].trim();

    if (timeValuePattern.test(firstLine)) {
        LOG("Validation: true");
        return true;
    }
    LOG("Validation: (3) false - неверный формат первой строки");
    return false;
}

/** Конвертация */
export function Convert_Depth(depth) {
    let DEP = "TIME\tDEPTH\n";

    const newDEP = depth.split(/\r?\n/)
        .filter(line => line.trim() !== '')
        .map(line => {
            const parts = line.trim().split('\t');
            if (parts.length < 2) return null;

            const [time, value] = parts;
            const timeParts = time.split(':');
            if (timeParts.length !== 3) return null;

            const hh = timeParts[0].padStart(2, '0');
            const mm = timeParts[1].padStart(2, '0');
            const ss = timeParts[2].padStart(2, '0');
            const newTime = `${hh}:${mm}:${ss}:000`;

            const newValue = value.replace(/,/g, '.');
            return `${newTime}\t${newValue}`;
        })
        .filter(Boolean)
        .join('\n');

    DEP += newDEP + '\n';
    LOG("Convert Complete!!!");
    return DEP;
}
