const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { okEmbed, errEmbed } = require('../../lib/embedStyle');
const { deleteWarn } = require('../../lib/warns');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('delwarn')
    .setDescription('Delete a warn by ID.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addStringOption(o => o.setName('id').setDescription('Warn ID').setRequired(true)),
  async execute(interaction) {
    const id = interaction.options.getString('id', true).trim();
    const ok = deleteWarn(interaction.guild.id, id);
    if (!ok) return interaction.reply({ embeds: [errEmbed('Warn ID not found for this server.')], ephemeral: true });
    return interaction.reply({ embeds: [okEmbed('Deleted', `Deleted warn \`${id}\`.`)], ephemeral: true });
  },
};
