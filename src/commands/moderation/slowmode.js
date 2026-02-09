const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { okEmbed, errEmbed, darkEmbed } = require('../../lib/embedStyle');
const { clampInt } = require('../../lib/modHelpers');
const { getGuildConfig } = require('../../lib/warns');
const { sendModLog } = require('../../lib/modLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('slowmode')
    .setDescription('Set slowmode in this channel.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
    .addIntegerOption(o => o.setName('seconds').setDescription('0-21600').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)),
  async execute(interaction) {
    const secs = clampInt(interaction.options.getInteger('seconds', true), 0, 21600, 0);
    const reason = interaction.options.getString('reason') || 'No reason provided';

    try {
      await interaction.channel.setRateLimitPerUser(secs, reason);
      await interaction.reply({ embeds: [okEmbed('Slowmode', `Set slowmode to **${secs}s** in <#${interaction.channel.id}>.`)] });

      const cfg = getGuildConfig(interaction.guild.id);
      await sendModLog(interaction, cfg, darkEmbed('Mod Log • Slowmode').setDescription(`**Moderator:** <@${interaction.user.id}>\n**Channel:** <#${interaction.channel.id}>\n**Seconds:** ${secs}\n**Reason:** ${reason}`));
    } catch {
      return interaction.reply({ embeds: [errEmbed('Could not set slowmode (missing perms).')], ephemeral: true });
    }
  },
};
