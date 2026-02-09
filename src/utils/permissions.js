const { PermissionFlagsBits } = require("discord.js");

function requireUserPerms(interaction, perms = []) {
  if (!interaction.inGuild()) return { ok: false, reason: "This command can only be used in a server." };
  const member = interaction.member;
  for (const p of perms) {
    if (!member.permissions.has(p)) {
      return { ok: false, reason: `You need **${permName(p)}** to use this.` };
    }
  }
  return { ok: true };
}

function permName(bit) {
  const map = {
    [PermissionFlagsBits.Administrator]: "Administrator",
    [PermissionFlagsBits.BanMembers]: "Ban Members",
    [PermissionFlagsBits.KickMembers]: "Kick Members",
    [PermissionFlagsBits.ModerateMembers]: "Timeout Members",
    [PermissionFlagsBits.ManageMessages]: "Manage Messages",
    [PermissionFlagsBits.ManageChannels]: "Manage Channels",
    [PermissionFlagsBits.ManageGuild]: "Manage Server",
    [PermissionFlagsBits.ViewAuditLog]: "View Audit Log"
  };
  return map[bit] || "Required Permission";
}

module.exports = { requireUserPerms };
