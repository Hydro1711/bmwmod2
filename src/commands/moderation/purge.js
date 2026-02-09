const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { okEmbed, errEmbed, darkEmbed } = require('../../lib/embedStyle');
const { clampInt } = require('../../lib/modHelpers');
const { getGuildConfig } = require('../../lib/warns');
const { sendModLog } = require('../../lib/modLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('purge')
    .setDescription('Bulk delete messages in this channel.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addIntegerOption(o => o.setName('amount').setDescription('1-100').setRequired(true))
    .addUserOption(o => o.setName('user').setDescription('Only delete messages from this user (optional)').setRequired(false)),
  async execute(interaction) {
    const amount = clampInt(interaction.options.getInteger('amount', true), 1, 100, 10);
    const filterUser = interaction.options.getUser('user');

    await interaction.deferReply({ ephemeral: true });

    const msgs = await interaction.channel.messages.fetch({ limit: 100 }).catch(() => null);
    if (!msgs) return interaction.editReply({ embeds: [errEmbed('Could not fetch messages in this channel.')], ephemeral: true });

    const toDelete = msgs
      .filter(m => !m.pinned)
      .filter(m => (filterUser ? m.author.id === filterUser.id : true))
      .first(amount);

    try {
      const deleted = await interaction.channel.bulkDelete(toDelete, true);
      await interaction.editReply({ embeds: [okEmbed('Purged', `Deleted **${deleted.size}** messages.`)] });

      const cfg = getGuildConfig(interaction.guild.id);
      await sendModLog(interaction, cfg, darkEmbed('Mod Log • Purge').setDescription(`**Moderator:** <@${interaction.user.id}>\n**Channel:** <#${interaction.channel.id}>\n**Deleted:** ${deleted.size}${filterUser ? `\n**User filter:** <@${filterUser.id}>` : ''}`));
    } catch {
      return interaction.editReply({ embeds: [errEmbed('Could not bulk delete (messages older than 14 days can’t be bulk deleted).')] });
    }
  },
};
