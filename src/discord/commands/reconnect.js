const { SlashCommandBuilder } = require("discord.js");
const { reconnect, onNextSpawn } = require("../../minecraft/manager");
const { adminOnly } = require("../permissions");

module.exports = {
    data: adminOnly(new SlashCommandBuilder())
        .setName("reconnect")
        .setDescription("Reconnect your bot."),

    async execute(interaction) {

        await interaction.reply("Bot is reconnecting...");

        onNextSpawn(() => interaction.editReply("Bot has reconnected!"));
        reconnect();
    }
};
