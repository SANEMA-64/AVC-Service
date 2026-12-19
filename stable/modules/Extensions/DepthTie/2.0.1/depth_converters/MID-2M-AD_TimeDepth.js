/** Функция вывода лога на экран */
function LOG(message) {
    let Now = new Date();
    console.log(Now.toTimeString() + ":" + Now.getMilliseconds() + ' : "MID-2M-AD_TimeDepth.js" -> ' + message);
}

function normalizeLineEndings(depth) {
    return depth.replace(/\r/g, "");
}

function extractDataLines(depth) {
    return normalizeLineEndings(depth)
        .split("\n")
        .map(line => line.trim())
        .filter(line => line !== "");
}

function normalizeDeviceName(line) {
    return line
        .toLowerCase()
        .replace(/№\s*\d+/g, "")
        .replace(/#\s*\d+/g, "")
        .trim();
}

function isValidDeviceLine(line) {
    const normalized = normalizeDeviceName(line);
    return normalized === "мид-2м-ад" || normalized === "mid-2m-ad";
}

function isHeaderLine(line) {
    const normalized = line
        .toLowerCase()
        .replace(/\s+/g, " ")
        .trim();

    if (!normalized.startsWith("глубина (м);")) {
        return false;
    }

    return /^глубина\s*\(м\)\s*;\s*время\s*\(.+\)$/.test(normalized);
}

function normalizeTimeToOutputFormat(rawTime) {
    const time = rawTime.replace(",", ".").trim();

    let match = time.match(/^(\d{1,2}):(\d{2}):(\d{2})(?:\.(\d+))?$/);
    if (!match) {
        match = time.match(/^(\d{1,2}):(\d{2})(?:\.(\d+))?$/);
        if (match) {
            const minutes = match[1].padStart(2, "0");
            const seconds = match[2];
            const milliseconds = (match[3] || "").padEnd(3, "0").slice(0, 3);
            return "00:" + minutes + ":" + seconds + ":" + milliseconds;
        }
    }

    if (match) {
        const hours = match[1].padStart(2, "0");
        const minutes = match[2];
        const seconds = match[3];
        const milliseconds = (match[4] || "").padEnd(3, "0").slice(0, 3);
        return hours + ":" + minutes + ":" + seconds + ":" + milliseconds;
    }

    match = time.match(/^(\d{4,6})(?:\.(\d+))?$/);
    if (!match) {
        return null;
    }

    const digits = match[1];
    const milliseconds = (match[2] || "").padEnd(3, "0").slice(0, 3);

    if (digits.length === 4) {
        const minutes = digits.slice(0, 2);
        const seconds = digits.slice(2, 4);
        return "00:" + minutes + ":" + seconds + ":" + milliseconds;
    }

    if (digits.length === 5) {
        const hours = "0" + digits.slice(0, 1);
        const minutes = digits.slice(1, 3);
        const seconds = digits.slice(3, 5);
        return hours + ":" + minutes + ":" + seconds + ":" + milliseconds;
    }

    const hours = digits.slice(0, 2);
    const minutes = digits.slice(2, 4);
    const seconds = digits.slice(4, 6);
    return hours + ":" + minutes + ":" + seconds + ":" + milliseconds;
}

function tryParseDepthTimeLine(line) {
    const match = line.match(/^([+-]?\d+(?:[.,]\d+)?)\s+([0-9:. ,]+)$/);
    if (!match) {
        return null;
    }

    const normalizedTime = normalizeTimeToOutputFormat(match[2]);
    if (normalizedTime === null) {
        return null;
    }

    return {
        depth: match[1].replace(",", "."),
        time: normalizedTime
    };
}

/** Проверка валидности метода конвертации к данному файлу глубины */
export function Validation_Depth(depth) {

    const lines = extractDataLines(depth);
    if (lines.length < 4) {
        LOG("Validation: (1) false");
        return false;
    }

    if (!isValidDeviceLine(lines[0])) {
        LOG("Validation: (2) false");
        return false;
    }

    if (!isHeaderLine(lines[1])) {
        LOG("Validation: (3) false");
        return false;
    }

    let validDataLines = 0;
    for (let i = 2; i < lines.length && validDataLines < 3; i++) {
        if (tryParseDepthTimeLine(lines[i]) !== null) {
            validDataLines += 1;
        } else {
            LOG("Validation: (4) false");
            return false;
        }
    }

    if (validDataLines === 3) {
        LOG("Validation: true");
        return true;
    }

    LOG("Validation: (5) false");
    return false;
}

/** Конвертация файла глубины */
export function Convert_Depth(depth) {

    let DEP = "TIME\tDEPTH\t";
    const lines = extractDataLines(depth);

    for (let i = 2; i < lines.length; i++) {
        const parsedLine = tryParseDepthTimeLine(lines[i]);

        if (parsedLine === null) {
            LOG("Warning: skip invalid line: " + (i + 1));
            continue;
        }

        DEP += "\n" + parsedLine.time + "\t" + parsedLine.depth + "\t";
    }

    LOG("Convert Complete!!!");
    return DEP;
}
