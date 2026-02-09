const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { okEmbed, errEmbed, darkEmbed } = require('../../lib/embedStyle');
const { getGuildConfig } = require('../../lib/warns');
const { sendModLog } = require('../../lib/modLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Unban a user by ID.')
    .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
    .addStringOption(o => o.setName('userid').setDescription('User ID').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    const userId = interaction.options.getString('userid', true).trim();
    const reason = interaction.options.getString('reason') || 'No reason provided';

    try {
      await interaction.guild.members.unban(userId, reason);
      await interaction.reply({ embeds: [okEmbed('Unbanned', `Unbanned \`${userId}\`.`)] });

      const cfg = getGuildConfig(interaction.guild.id);
      await sendModLog(interaction, cfg, darkEmbed('Mod Log • Unban').setDescription(`**Moderator:** <@${interaction.user.id}>\n**User ID:** \`${userId}\`\n**Reason:** ${reason}`));
    } catch {
      return interaction.reply({ embeds: [errEmbed('Could not unban that ID (not banned / missing perms).')], ephemeral: true });
    }
  },
};
