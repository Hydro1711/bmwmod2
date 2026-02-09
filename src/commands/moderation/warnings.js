const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { darkEmbed } = require('../../lib/embedStyle');
const { listWarns, sumPoints, getGuildConfig } = require('../../lib/warns');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warnings')
    .setDescription('View a user’s warnings.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)),
  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const warns = listWarns(interaction.guild.id, user.id);
    const total = sumPoints(interaction.guild.id, user.id);
    const cfg = getGuildConfig(interaction.guild.id);

    if (!warns.length) {
      return interaction.reply({ embeds: [darkEmbed('Warnings').setDescription(`<@${user.id}> has no warnings.`)], ephemeral: true });
    }

    const lines = warns.slice(-15).map(w =>
      `\`${w.id}\` • **${w.points}** pts • <@${w.moderatorId}> • <t:${Math.floor(new Date(w.createdAt).getTime()/1000)}:R>\n↳ ${w.reason}${w.evidence ? ` • ${w.evidence}` : ''}`
    );

    const e = darkEmbed('Warnings')
      .setDescription(`**User:** <@${user.id}>\n**Total Points:** **${total}** / ${cfg.maxPoints}\n\n${lines.join('\n')}`)
      .setFooter({ text: 'Showing last 15 warnings' });

    return interaction.reply({ embeds: [e], ephemeral: true });
  },
};
