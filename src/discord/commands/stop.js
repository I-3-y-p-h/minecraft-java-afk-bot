const { SlashCommandBuilder } = require("discord.js");
const { adminOnly } = require("../permissions");
const { disconnect } = require("../../minecraft/manager");
const { setMinecraftStatus } = require("../status");

module.exports = {
    data: adminOnly(new SlashCommandBuilder())
        .setName("stop")
        .setDescription("Take your bot offline."),

    async execute(interaction) {

        disconnect();

        setMinecraftStatus("idle", "Minecraft offline");

        await interaction.reply(
            "Bot is now offline."
        );
    }
};