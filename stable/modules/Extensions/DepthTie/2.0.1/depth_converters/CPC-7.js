/** Функция вывода лога на экран */
function LOG(message){
    let Now = new Date();
    console.log(Now.toTimeString() + ":" + Now.getMilliseconds() + ' : "CPC-7.js" -> ' + message);
}

/** Проверка валидности метода конвертации к данному файлу глубины */
export function Validation_Depth(depth){

    /** @TODO Из за русских символов, не получается нормально проверить некоторые строки! */

    // Построчное разделение
    let FILE = depth.split("\n");

    // Для проверки валидности, проверяем заголовочные данные файла
    let LINE_1 = FILE[0];   // Расшифровка каналов РУ
    let LINE_2 = FILE[1];   // Расшифровка каналов EN
    let LINE_3 = FILE[2];   // Размерность каналов
    let LINE_4 = FILE[3];   // Информация о лебёдке

    let dmyhms = LINE_3.split('\t')[0];

    /** @TODO Проблема описаны выше! */
    // Проверка каналов РУ
    /*if(LINE_1 !== "ДатаВремя\tГлубина\tНатяжение\r"){
        LOG("Validation: (1) false");
        return false;
    }*/

    // Проверка каналов EN
    if(LINE_2 !== "DateTime\tG\tMM\tF\r"){
        LOG("Validation: (2) false");
        return false;
    }

    /** @TODO Проблема описаны выше! */
    //else if(LINE_3 !== "dmyhms\tм\tкг\r"){
    else if(dmyhms !== "dmyhms"){
        LOG("Validation: (3) false");
        return false;
    }

    /** @TODO Проблема описаны выше! */
    // Проверка информации о лебёдке
    /*else if(LINE_4 !== "Прибор\tСПС-7\tСПС-7\r"){
        LOG("Validation: (4) false");
        return false;
    }*/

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
    for(let ID = 5; ID < FILE.length; ID++ ){
        let LINE = FILE[ID].split('\t');    // Разделяем данные
        let DATA = LINE[0].split(' ');      // Разделяем дату и время
        let TIME = DATA[1];                 // Берём только время
        let DEPTH = LINE[1];                // Из данных берём только глубину (в метрах)

        // Проверка на ненулевые значения
        if( TIME !== "" && TIME !== undefined && DEPTH !== "" && DEPTH !== undefined){
            DEP += '\n' + TIME + ':000\t' + DEPTH + '\t';
        }else{
            LOG("Warning: null value line: " + (ID+1));
        }
    }

    // Возвращаем нужный формат
    LOG("Convert Complete!!!");
    return DEP;
}
