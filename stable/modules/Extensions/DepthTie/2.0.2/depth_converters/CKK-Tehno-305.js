/** Функция вывода лога на экран */
function LOG(message){
    let Now = new Date();
    console.log(Now.toTimeString() + ":" + Now.getMilliseconds() + ' : "CKK-Tehno-305.js" -> ' + message);
}

/** Проверка валидности метода конвертации к данному файлу глубины */
export function Validation_Depth(depth){

    // Построчное разделение
    let FILE = depth.split("\n");

    // Для проверки валидности, проверяем заголовочные данные файла
    let LINE_1 = FILE[0];   // Общая информация
    let LINE_2 = FILE[1];   // Расшифровка каналов
    let LINE_3 = FILE[2];   // Размерность каналов

    // Проверка устройства
    if(LINE_1 !== "device\tCKK-Tehno 305\tcode\t101\t\r"){
        LOG("Validation: (1) false");
        return false;
    }

    // Проверка каналов
    else if(LINE_2 !== "DateTime\tDepth\tWeight\tSpeed\t\r"){
        LOG("Validation: (2) false");
        return false;
    }

    // Проверка размерности
    else if(LINE_3 !== "s\tm\tkg\tm/h\r"){
        LOG("Validation: (3) false");
        return false;
    }

    // Если все проверки пройдены, можно приступать к обработке
    else{
        LOG("Validation: true");
        return true;
    }
}

/** Конвертация файла глубины */
export function Convert_Depth(depth) {

    // Обязательная шапка
    let DEP = "TIME\tDEPTH\t";

    // Построчное разделение
    let FILE = depth.split("\n");

    // Проходимся по всем данным файла глубины
    for(let ID = 3; ID < FILE.length; ID++ ){
        let LINE = FILE[ID].split('\t');    // Разделяем данные
        let DATA = LINE[0].split(' ');      // Разделяем дату и время
        let TIME = DATA[1];                 // Берём только время
        let DEPTH = LINE[1];                // Из данных берём только глубину (в метрах)

        // Проверка на ненулевые значения
        if( TIME !== "" && TIME !== undefined && DEPTH !== "" && DEPTH !== undefined){
            DEP += '\n' + TIME + '\t' + DEPTH + '\t';
        }else{
            LOG("Warning: null value line: " + (ID+1));
        }
    }

    // Возвращаем нужный формат
    LOG("Convert Complete!!!");
    return DEP;
}
