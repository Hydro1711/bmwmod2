const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { okEmbed, errEmbed, darkEmbed } = require('../../lib/embedStyle');
const { getGuildConfig } = require('../../lib/warns');
const { sendModLog } = require('../../lib/modLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a user.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false))
    .addBooleanOption(o => o.setName('delete_messages').setDescription('Delete last 24h messages').setRequired(false)),
  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';
    const del = interaction.options.getBoolean('delete_messages') || false;

    try {
      await interaction.guild.members.ban(user.id, { reason, deleteMessageSeconds: del ? 86400 : 0 });
      await interaction.reply({ embeds: [okEmbed('Banned', `Banned <@${user.id}>.\n**Reason:** ${reason}`)] });

      const cfg = getGuildConfig(interaction.guild.id);
      await sendModLog(interaction, cfg, darkEmbed('Mod Log • Ban').setDescription(`**Moderator:** <@${interaction.user.id}>\n**User:** <@${user.id}>\n**Reason:** ${reason}`));
    } catch {
      return interaction.reply({ embeds: [errEmbed('I couldn’t ban that user (missing perms / hierarchy).')], ephemeral: true });
    }
  },
};
