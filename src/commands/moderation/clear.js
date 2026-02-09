const { SlashCommandBuilder, PermissionFlagsBits } = require("discord.js");
const { statusEmbed } = require("../../utils/embeds");
const { requireUserPerms } = require("../../utils/permissions");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("clear")
    .setDescription("Bulk delete messages")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(o => o.setName("amount").setDescription("Messages to delete (1-100)").setRequired(true).setMinValue(1).setMaxValue(100))
  ,
  async execute(interaction, ctx) {

const chk = requireUserPerms(interaction, [PermissionFlagsBits.ManageMessages]);
if (!chk.ok) return interaction.reply({ ephemeral: true, embeds: [statusEmbed("No permission", chk.reason, "danger")] });

const amount = interaction.options.getInteger("amount", true);
const deleted = await interaction.channel.bulkDelete(amount, true).catch(() => null);
if (!deleted) return interaction.reply({ ephemeral: true, embeds: [statusEmbed("Failed", "Couldn't delete messages here.", "warning")] });

return interaction.reply({ ephemeral: true, embeds: [statusEmbed("Cleared", `Deleted **${deleted.size}** message(s).`, "success")] });
  }
};
