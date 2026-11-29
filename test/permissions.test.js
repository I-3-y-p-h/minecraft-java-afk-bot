const test = require("node:test");
const assert = require("node:assert/strict");
const { PermissionsBitField, PermissionFlagsBits } = require("discord.js");
const { isAllowed } = require("../src/discord/permissions");

function interaction(permissions, inGuild = true) {
    return {
        inGuild: () => inGuild,
        memberPermissions: permissions === null ? null : new PermissionsBitField(permissions)
    };
}

test("only server administrators may control the bot", () => {
    assert.equal(isAllowed(interaction(PermissionFlagsBits.Administrator)), true);
    assert.equal(isAllowed(interaction(PermissionFlagsBits.SendMessages)), false);
    assert.equal(isAllowed(interaction(null, false)), false);
});

test("every slash command is admin-only and guild-only", () => {
    for (const name of ["say", "stop", "reconnect", "autoreconnect"]) {
        const data = require(`../src/discord/commands/${name}`).data.toJSON();
        assert.equal(data.default_member_permissions, String(PermissionFlagsBits.Administrator), name);
        assert.deepEqual(data.contexts, [0], name);
    }
});
