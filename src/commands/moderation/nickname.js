const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { okEmbed, errEmbed, darkEmbed } = require('../../lib/embedStyle');
const { canActOnMember } = require('../../lib/modHelpers');
const { getGuildConfig } = require('../../lib/warns');
const { sendModLog } = require('../../lib/modLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('nickname')
    .setDescription('Set or clear a member nickname.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageNicknames)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
    .addStringOption(o => o.setName('name').setDescription('New nickname (omit to clear)').setRequired(false))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const name = interaction.options.getString('name');
    const reason = interaction.options.getString('reason') || 'No reason provided';

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.reply({ embeds: [errEmbed('That user is not in this server.')], ephemeral: true });

    const me = interaction.guild.members.me;
    if (!canActOnMember(me, member)) return interaction.reply({ embeds: [errEmbed('I can’t edit that member (hierarchy).')], ephemeral: true });

    try {
      await member.setNickname(name ?? null, reason);
      await interaction.reply({ embeds: [okEmbed('Nickname', name ? `Set nickname for <@${user.id}> to **${name}**.` : `Cleared nickname for <@${user.id}>.`)] });

      const cfg = getGuildConfig(interaction.guild.id);
      await sendModLog(interaction, cfg, darkEmbed('Mod Log • Nickname').setDescription(`**Moderator:** <@${interaction.user.id}>\n**User:** <@${user.id}>\n**Nickname:** ${name ? name : 'cleared'}\n**Reason:** ${reason}`));
    } catch {
      return interaction.reply({ embeds: [errEmbed('Could not set nickname (missing perms).')], ephemeral: true });
    }
  },
};
