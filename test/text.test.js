const test = require("node:test");
const assert = require("node:assert/strict");
const { chatComponentToText } = require("../src/minecraft/text");

test("reads 1.8.9 kick reasons sent as JSON chat components", () => {
    const reason = JSON.stringify({ text: "§cDu wurdest ", extra: [{ text: "gekickt" }, "!"] });
    assert.equal(chatComponentToText(reason), "Du wurdest gekickt!");
});

test("reads kick reasons sent as NBT tags by newer servers", () => {
    const reason = {
        type: "compound",
        value: {
            text: { type: "string", value: "Server " },
            extra: { type: "list", value: { type: "string", value: ["closed"] } }
        }
    };
    assert.equal(chatComponentToText(reason), "Server closed");
});

test("keeps plain and non-JSON kick reasons", () => {
    assert.equal(chatComponentToText("socketClosed"), "socketClosed");
    assert.equal(chatComponentToText("[GrieferGames] Wartung"), "[GrieferGames] Wartung");
    assert.equal(chatComponentToText(undefined), "");
});
