/** Функция вывода лога на экран */
function LOG(message) {
    let Now = new Date();
    console.log(Now.toTimeString() + ":" + Now.getMilliseconds() + ' : "Astrachan_MID_1M_Depth.js" -> ' + message);
}

/** Проверка валидности метода конвертации к данному файлу глубины */
export function Validation_Depth(depth) {

    // Построчное разделение
    let FILE = depth.split("\n");
    let COUNT = 0;
    let LINE_CHECKOUT = 3;

    if (FILE.length >= 3) {
        for (let id = 0; id < LINE_CHECKOUT; id++) {

            let LINE = FILE[id];
            let ARR_VAL = LINE.split("\t");
            
            if (ARR_VAL.length == 3) {

                let VAL_1 = ARR_VAL[1].split(".");
                let VAL_2 = ARR_VAL[2].split(".");

                if (VAL_1.length == 2 && VAL_2.length == 2) {
                    if (VAL_1[1].length == 2 && VAL_2[1].length == 3)
                        COUNT += 1;
                } else LOG("Validation: (3) false");
            }
            else {
                let LINE = FILE[id];
                let ARR_VAL = LINE.split(" ");

                if (ARR_VAL.length == 3) {
                    let VAL_1 = ARR_VAL[1].split(".");
                    let VAL_2 = ARR_VAL[2].split(".");

                    if (VAL_1.length == 2 && VAL_2.length == 2) {
                        if (VAL_1[1].length == 2 && VAL_2[1].length == 3)
                            COUNT += 1;
                    } else LOG("Validation: (3) false");
                }
                else LOG("Validation: (2) false");
            }
        }
    } else LOG("Validation: (1) false");

    if (COUNT == LINE_CHECKOUT) {
        LOG("Validation: true");
        return true;
    } else LOG("Validation: (4) false");

    return false;
}

/** Конвертация файла глубины */
export function Convert_Depth(depth) {

    // Обязательная шапка
    let DEP = "TIME\tDEPTH\t";

    // Построчное разделение
    let FILE = depth.split("\n");

    // Проходимся по всем данным файла глубины
    for (let ID = 0; ID < FILE.length; ID++) {

        let LINE = FILE[ID].split('\t');    // Разделяем данные

        if (LINE.length == 3) {

            let DEPTH = LINE[1];
            let TIME = new Date(LINE[0] * 1000).toISOString("HH:mm:ss.sss").substring(11, 23);
            TIME = TIME.replace(".", ":");

            //  LOG(ID + " -> DEPTH = " + DEPTH);
            // LOG(ID + " -> Time = " + TIME);

            // Проверка на ненулевые значения
            if (TIME !== "" && TIME !== undefined &&
                DEPTH !== "" && DEPTH !== undefined) {
                DEP += '\n' + TIME + '\t' + DEPTH + '\t';
            }

            // Отладка
            else LOG("Warning: null value line: " + (ID + 1));
        }
        else {
            let LINE = FILE[ID].split(' ');    // Разделяем данные

            if (LINE.length == 3) {

                let DEPTH = LINE[1];
                let TIME = new Date(LINE[0] * 1000).toISOString("HH:mm:ss.sss").substring(11, 23);
                TIME = TIME.replace(".", ":");

                //  LOG(ID + " -> DEPTH = " + DEPTH);
                // LOG(ID + " -> Time = " + TIME);

                // Проверка на ненулевые значения
                if (TIME !== "" && TIME !== undefined &&
                    DEPTH !== "" && DEPTH !== undefined) {
                    DEP += '\n' + TIME + '\t' + DEPTH + '\t';
                }

                // Отладка
                else LOG("Warning: null value line: " + (ID + 1));
            }
        }
        
    }

    // Возвращаем нужный формат
    LOG("Convert Complete!!!");
    return DEP;
}
