/** Функция вывода лога на экран */
function LOG(message){
    let Now = new Date();
    console.log(Now.toTimeString() + ":" + Now.getMilliseconds() + ' : "000_SKK-Tehno-310.js" -> ' + message);
}

function normalizeLineEndings(depth) {
    return depth.replace(/\uFEFF/g, "").replace(/\r/g, "");
}

function getLines(depth) {
    return normalizeLineEndings(depth)
        .split("\n")
        .filter(line => line.trim() !== "");
}

function tryParseDataLine(line) {
    let columns = line.split("\t");
    if (columns.length < 2) {
        return null;
    }

    let dateTime = columns[0].trim().split(/\s+/);
    if (dateTime.length < 2) {
        return null;
    }

    let time = dateTime[1].trim();
    let depth = columns[1].trim().replace(",", ".");

    if (time === "" || depth === "") {
        return null;
    }

    if (!/^\d{2}\.\d{2}\.\d{4}$/.test(dateTime[0])) {
        return null;
    }

    if (!/^\d{2}:\d{2}:\d{2}:\d{3}$/.test(time)) {
        return null;
    }

    if (!/^[+-]?\d+(?:\.\d+)?$/.test(depth)) {
        return null;
    }

    return {
        time: time,
        depth: depth
    };
}

/** Проверка валидности метода конвертации к данному файлу глубины */
export function Validation_Depth(depth){

    let FILE = getLines(depth);
    let COUNT = 0;

    if (FILE.length < 4) {
        LOG("Validation: (1) false");
        return false;
    }

    if (FILE[0].trim() !== "device\tSKK-Tehno 310\tcode\t536") {
        LOG("Validation: (2) false");
        return false;
    }

    if (FILE[1].trim() !== "DateTime\tDepth\tWeight\tSpeed") {
        LOG("Validation: (3) false");
        return false;
    }

    if (FILE[2].trim() !== "s\tm\tkg\tm/h") {
        LOG("Validation: (4) false");
        return false;
    }

    for (let ID = 3; ID < FILE.length && COUNT < 3; ID++) {
        if (tryParseDataLine(FILE[ID]) !== null) {
            COUNT += 1;
        } else {
            LOG("Validation: (5) false");
            return false;
        }
    }

    if (COUNT < 1) {
        LOG("Validation: (6) false");
        return false;
    }

    LOG("Validation: true");
    return true;
}

/** Конвертация файла глубины */
export function Convert_Depth(depth) {

    let DEP = "TIME\tDEPTH\t";
    let FILE = getLines(depth);

    for(let ID = 3; ID < FILE.length; ID++ ){
        let parsedLine = tryParseDataLine(FILE[ID]);

        if(parsedLine !== null){
            DEP += "\n" + parsedLine.time + "\t" + parsedLine.depth + "\t";
        }else{
            LOG("Warning: skip invalid line: " + (ID + 1));
        }
    }

    LOG("Convert Complete!!!");
    return DEP;
}
