const { SlashCommandBuilder } = require("discord.js");
const { panelEmbed } = require("../../utils/embeds");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("about")
    .setDescription("About Bmw Assistant"),

  async execute(interaction) {
    const embed = panelEmbed("Bmw Assistant", [
      "Moderation, anti-raid and anti-spam",
      "Settings panel: /settings",
      "Built on discord.js v14 + SQLite"
    ], [
      { name: "Tip", value: "Set a log channel in `/settings` so actions get recorded.", inline: false }
    ]);

    return interaction.reply({ embeds: [embed], ephemeral: true });
  }
};
