const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { okEmbed, errEmbed, darkEmbed } = require('../../lib/embedStyle');
const { canActOnMember } = require('../../lib/modHelpers');
const { getGuildConfig } = require('../../lib/warns');
const { sendModLog } = require('../../lib/modLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('untimeout')
    .setDescription('Remove a timeout.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.reply({ embeds: [errEmbed('That user is not in this server.')], ephemeral: true });

    const me = interaction.guild.members.me;
    if (!canActOnMember(me, member)) return interaction.reply({ embeds: [errEmbed('I can’t modify that member (hierarchy).')], ephemeral: true });

    try {
      await member.timeout(null, reason);
      await interaction.reply({ embeds: [okEmbed('Timeout Removed', `Removed timeout for <@${user.id}>.`)] });

      const cfg = getGuildConfig(interaction.guild.id);
      await sendModLog(interaction, cfg, darkEmbed('Mod Log • Untimeout').setDescription(`**Moderator:** <@${interaction.user.id}>\n**User:** <@${user.id}>\n**Reason:** ${reason}`));
    } catch {
      return interaction.reply({ embeds: [errEmbed('Could not remove timeout (missing perms).')], ephemeral: true });
    }
  },
};
