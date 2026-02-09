const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { okEmbed } = require('../../lib/embedStyle');
const { clearWarns } = require('../../lib/warns');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('clearwarnings')
    .setDescription('Clear all warnings for a user.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    .addUserOption(o => o.setName('user').setDescription('User').setRequired(true)),
  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const removed = clearWarns(interaction.guild.id, user.id);
    return interaction.reply({ embeds: [okEmbed('Cleared', `Removed **${removed}** warnings for <@${user.id}>.`)], ephemeral: true });
  },
};
