const FORMATTING_CODES = /§[0-9A-FK-OR]/gi;

function stripFormatting(text) {
    return text.replace(FORMATTING_CODES, "").trim();
}

function toPlainText(value) {
    if (value === undefined || value === null) return "";
    let text;
    if (typeof value === "string") text = value;
    else if (typeof value.toString === "function") text = value.toString();
    else text = JSON.stringify(value);
    return stripFormatting(text);
}

// Kick reasons arrive as a JSON chat component string on old servers (1.8.9),
// as an NBT tag on 1.20.3+, or as a plain string. All of them become readable text.
function chatComponentToText(value) {
    return stripFormatting(componentText(value));
}

function componentText(value) {
    if (value === undefined || value === null) return "";

    if (typeof value === "string") {
        const trimmed = value.trim();
        if (/^[{["]/.test(trimmed)) {
            try {
                return componentText(JSON.parse(trimmed));
            } catch {
                // Not JSON after all: use the string as it is.
            }
        }
        return value;
    }

    if (typeof value !== "object") return String(value);
    if (Array.isArray(value)) return value.map(componentText).join("");
    if (isNbtTag(value)) return componentText(simplifyNbt(value));
    if (value.toString !== Object.prototype.toString) return value.toString();

    let text = "";
    if (typeof value.text === "string") text = value.text;
    else if (typeof value.translate === "string") text = value.translate;
    else if (typeof value[""] === "string") text = value[""];

    if (Array.isArray(value.extra)) text += value.extra.map(componentText).join("");
    return text;
}

function isNbtTag(value) {
    return typeof value.type === "string" && "value" in value;
}

function simplifyNbt(tag) {
    if (tag === null || typeof tag !== "object") return tag;
    if (tag.type === "compound") {
        return Object.fromEntries(
            Object.entries(tag.value).map(([key, child]) => [key, simplifyNbt(child)])
        );
    }
    if (tag.type === "list") {
        const { type, value } = tag.value;
        return value.map(child => simplifyNbt({ type, value: child }));
    }
    return tag.value;
}

module.exports = { toPlainText, chatComponentToText };
