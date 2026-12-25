/** Функция вывода лога на экран */
function LOG(message) {
    let Now = new Date();
    console.log(
        Now.toTimeString() +
        ":" +
        Now.getMilliseconds() +
        ' : "Oman_OB76.js" -> ' +
        message
    );
}

/** Проверка валидности txt/csv файла */
export function Validation_Depth(depth) {

    let FILE = depth.split("\n");

    // Минимум 3 строки:
    // HEADER
    // UNITS
    // DATA
    if (FILE.length < 3) {
        LOG("Validation: file too small");
        return false;
    }

    // Удаляем \r
    let HEADER = FILE[0].replace("\r", "").trim();
    let DATA = FILE[2].replace("\r", "").trim();

    // Проверка заголовка
    if (
        HEADER !== "DATE,TIME,DEPTH,SPEED,TENSION"
    ) {
        LOG("Validation: invalid header");
        return false;
    }

    // Проверка первой строки данных
    let ARR = DATA.split(",");

    if (ARR.length < 5) {
        LOG("Validation: invalid data columns");
        return false;
    }

    // Проверка DEPTH
    let DEPTH = ARR[2];

    if (isNaN(parseFloat(DEPTH))) {
        LOG("Validation: invalid depth value");
        return false;
    }

    LOG("Validation: true");
    return true;
}

/** Конвертация файла глубины */
export function Convert_Depth(depth) {

    // Шапка выходного файла
    let DEP = "TIME\tDEPTH\t";

    // Разделяем файл построчно
    let FILE = depth.split("\n");

    // Начинаем с 2 строки данных
    // 0 = header
    // 1 = units
    for (let ID = 2; ID < FILE.length; ID++) {

        let LINE = FILE[ID]
            .replace("\r", "")
            .trim();

        // Пустая строка
        if (LINE === "")
            continue;

        let ARR = LINE.split(",");

        // Проверка количества колонок
        if (ARR.length < 5) {
            LOG("Warning: invalid line -> " + (ID + 1));
            continue;
        }

        let TIME = ARR[1];
        let DEPTH = ARR[2];

        // Добавляем миллисекунды
        TIME += ":000";

        // Проверка значений
        if (
            TIME !== "" &&
            TIME !== undefined &&
            DEPTH !== "" &&
            DEPTH !== undefined
        ) {

            DEP += "\n" + TIME + "\t" + DEPTH + "\t";
        }
        else {
            LOG("Warning: null value line -> " + (ID + 1));
        }
    }

    LOG("Convert Complete!!!");

    return DEP;
}