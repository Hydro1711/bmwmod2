const { EmbedBuilder } = require('discord.js');

function darkEmbed(title) {
  return new EmbedBuilder()
    .setTitle(title)
    .setColor(0x0B0F14)
    .setTimestamp();
}

function okEmbed(title, desc) {
  const e = darkEmbed(title);
  if (desc) e.setDescription(desc);
  return e;
}

function errEmbed(desc) {
  return new EmbedBuilder()
    .setTitle('Bmw Assistant')
    .setDescription(desc)
    .setColor(0x8B0000)
    .setTimestamp();
}

module.exports = { darkEmbed, okEmbed, errEmbed };
