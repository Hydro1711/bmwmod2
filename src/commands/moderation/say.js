const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { darkEmbed, errEmbed } = require('../../lib/embedStyle');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('say')
    .setDescription('Send an announcement embed as the bot.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
    .addStringOption(o => o.setName('title').setDescription('Title').setRequired(true))
    .addStringOption(o => o.setName('message').setDescription('Message').setRequired(true))
    .addChannelOption(o => o.setName('channel').setDescription('Channel (optional)').setRequired(false)),
  async execute(interaction) {
    const title = interaction.options.getString('title', true);
    const message = interaction.options.getString('message', true);
    const channel = interaction.options.getChannel('channel') || interaction.channel;

    try {
      await channel.send({ embeds: [darkEmbed(title).setDescription(message)] });
      await interaction.reply({ embeds: [darkEmbed('Sent').setDescription(`Sent to <#${channel.id}>.`)], ephemeral: true });
    } catch {
      return interaction.reply({ embeds: [errEmbed('Could not send to that channel (missing perms).')], ephemeral: true });
    }
  },
};
