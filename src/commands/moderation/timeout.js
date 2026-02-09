const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { okEmbed, errEmbed, darkEmbed } = require('../../lib/embedStyle');
const { canActOnMember, clampInt } = require('../../lib/modHelpers');
const { getGuildConfig } = require('../../lib/warns');
const { sendModLog } = require('../../lib/modLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('timeout')
    .setDescription('Timeout a member.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addIntegerOption(o => o.setName('minutes').setDescription('1-10080').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const mins = clampInt(interaction.options.getInteger('minutes', true), 1, 10080, 10);
    const reason = interaction.options.getString('reason') || 'No reason provided';

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.reply({ embeds: [errEmbed('That user is not in this server.')], ephemeral: true });

    const me = interaction.guild.members.me;
    if (!canActOnMember(me, member)) return interaction.reply({ embeds: [errEmbed('I can’t timeout that member (hierarchy).')], ephemeral: true });

    try {
      await member.timeout(mins * 60 * 1000, reason);
      await interaction.reply({ embeds: [okEmbed('Timed Out', `Timed out <@${user.id}> for **${mins}** minutes.\n**Reason:** ${reason}`)] });

      const cfg = getGuildConfig(interaction.guild.id);
      await sendModLog(interaction, cfg, darkEmbed('Mod Log • Timeout').setDescription(`**Moderator:** <@${interaction.user.id}>\n**User:** <@${user.id}>\n**Duration:** ${mins} minutes\n**Reason:** ${reason}`));
    } catch {
      return interaction.reply({ embeds: [errEmbed('Could not timeout (missing perms).')], ephemeral: true });
    }
  },
};
