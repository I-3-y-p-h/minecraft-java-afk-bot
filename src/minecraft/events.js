const { loadConfig } = require("../config");
const { log } = require("../logger");
const { toPlainText, chatComponentToText } = require("./text");

function registerMinecraftEvents(bot, callbacks = {}, settings = loadConfig()) {
    const startup = settings.startup;
    let disconnected = false;
    let spawnHandled = false;
    let switchCommandsSent = false;
    let homeSequenceStarted = false;

    bot.on("end", reason => {
        disconnected = true;
        const detail = chatComponentToText(reason);
        log.error(detail ? `Minecraft-Verbindung getrennt: ${detail}` : "Minecraft-Verbindung getrennt.");
    });

    bot.on("login", () => {
        log.success(`Bot ist als ${bot.username || "Minecraft-Spieler"} verbunden.`);
        runCallback(callbacks.onLogin, "onLogin");
    });

    bot.on("spawn", () => {
        runCallback(callbacks.onSpawn, "onSpawn");
        if (spawnHandled) return;
        spawnHandled = true;

        sendSwitchCommands().catch(error => {
            log.error(`Startablauf fehlgeschlagen: ${error.message}`);
        });
    });

    bot.on("messagestr", message => {
        const plainMessage = toPlainText(message);
        if (!plainMessage || !switchCommandsSent || homeSequenceStarted) return;
        if (!plainMessage.includes(startup.dataLoadedMessage)) return;

        homeSequenceStarted = true;
        sendHomeCommands().catch(error => {
            log.error(`Home-Ablauf fehlgeschlagen: ${error.message}`);
        });
    });

    bot.on("kicked", reason => {
        const detail = chatComponentToText(reason) || "Unbekannter Grund";
        log.error(`Bot wurde gekickt: ${detail}`);
        runCallback(callbacks.onKicked, "onKicked", detail);
    });

    bot.on("error", error => {
        log.error(`Minecraft-Fehler: ${error.message}`);
    });

    async function sendSwitchCommands() {
        log.wait(`Warte ${formatSeconds(startup.switchAfterJoinMs)} Sekunden vor dem Serverwechsel.`);
        await sleep(startup.switchAfterJoinMs);
        if (disconnected) return;

        for (const [index, command] of startup.switchCommands.entries()) {
            if (disconnected) return;
            bot.chat(command);
            log.command(`${command} wurde gesendet.`);
            if (index < startup.switchCommands.length - 1) {
                await sleep(startup.switchCommandDelayMs);
            }
        }
        switchCommandsSent = true;
        log.wait("Warte auf die vollständige Datenmeldung von GrieferGames.");
    }

    async function sendHomeCommands() {
        log.success("Die Spielerdaten wurden vollständig heruntergeladen.");
        log.wait(`Warte ${formatSeconds(startup.homeAfterDataLoadedMs)} Sekunden vor dem Home-Teleport.`);
        await sleep(startup.homeAfterDataLoadedMs);
        if (disconnected) return;

        for (const [index, command] of startup.homeCommands.entries()) {
            if (disconnected) return;
            bot.chat(command);
            log.command(`${command} wurde gesendet.`);
            if (index < startup.homeCommands.length - 1) {
                await sleep(startup.homeCommandDelayMs);
            }
        }
        log.success("Startablauf vollständig abgeschlossen.");
        runCallback(callbacks.onStartupComplete, "onStartupComplete");
    }
}

// A failing callback (for example a Discord message that can no longer be edited)
// must not crash the process, neither synchronously nor as a rejected promise.
function runCallback(callback, name, ...args) {
    if (typeof callback !== "function") return;
    try {
        Promise.resolve(callback(...args)).catch(error => {
            log.error(`Callback ${name} fehlgeschlagen: ${error?.message ?? error}`);
        });
    } catch (error) {
        log.error(`Callback ${name} fehlgeschlagen: ${error?.message ?? error}`);
    }
}

function formatSeconds(milliseconds) {
    return (milliseconds / 1000).toLocaleString("de-DE", {
        minimumFractionDigits: 1,
        maximumFractionDigits: 1
    });
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

module.exports = { registerMinecraftEvents, toPlainText, runCallback };
