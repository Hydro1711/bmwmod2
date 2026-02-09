const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { statusEmbed } = require("../../utils/embeds");
const { requireUserPerms } = require("../../utils/permissions");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("raidmode")
    .setDescription("View or toggle raid mode")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
    .addStringOption(o =>
      o.setName("state")
        .setDescription("on/off/status")
        .addChoices(
          { name: "status", value: "status" },
          { name: "on", value: "on" },
          { name: "off", value: "off" }
        )
        .setRequired(false)
    )
    .addIntegerOption(o =>
      o.setName("minutes")
        .setDescription("How long to keep raid mode on (when turning on)")
        .setMinValue(1).setMaxValue(180)
        .setRequired(false)
    ),

  async execute(interaction, ctx) {
    const chk = requireUserPerms(interaction, [PermissionFlagsBits.ManageGuild]);
    if (!chk.ok) return interaction.reply({ ephemeral: true, embeds: [statusEmbed("No permission", chk.reason, "danger")] });

    const state = interaction.options.getString("state") || "status";
    const minutes = interaction.options.getInteger("minutes") || ctx.getSettings(interaction.guildId).raidModeMinutes;

    const cur = ctx.raidState.get(interaction.guildId);
    const active = cur && cur.until > Date.now();

    if (state === "status") {
      return interaction.reply({ embeds: [statusEmbed("Raid Mode", active ? `ON until <t:${Math.floor(cur.until/1000)}:R>` : "OFF", active ? "warning" : "success")] });
    }

    if (state === "on") {
      ctx.raidState.set(interaction.guildId, { until: Date.now() + minutes * 60_000 });
      return interaction.reply({ embeds: [statusEmbed("Raid Mode Enabled", `Enabled for **${minutes} min**.`, "warning")] });
    }

    if (state === "off") {
      ctx.raidState.delete(interaction.guildId);
      return interaction.reply({ embeds: [statusEmbed("Raid Mode Disabled", "Raid mode is now OFF.", "success")] });
    }

    return interaction.reply({ ephemeral: true, embeds: [statusEmbed("Invalid", "Unknown state.", "warning")] });
  }
};
