const { PermissionFlagsBits, InteractionContextType } = require("discord.js");

const REQUIRED_PERMISSION = PermissionFlagsBits.Administrator;

// Every command controls the Minecraft account (/say can run /pay), so only
// server administrators may see and use them, and never in DMs.
function adminOnly(builder) {
    return builder
        .setDefaultMemberPermissions(REQUIRED_PERMISSION)
        .setContexts(InteractionContextType.Guild);
}

// Checked again at runtime: the default permissions above only apply after
// `npm run deploy`, and server admins can loosen them in the integration settings.
function isAllowed(interaction) {
    return Boolean(interaction.inGuild() && interaction.memberPermissions?.has(REQUIRED_PERMISSION));
}

module.exports = { adminOnly, isAllowed, REQUIRED_PERMISSION };
