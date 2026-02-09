const { EmbedBuilder } = require("discord.js");
const { FOOTER, COLORS, BRAND } = require("../constants");

function baseEmbed(type = "info") {
  const color =
    type === "success" ? COLORS.SUCCESS :
    type === "warning" ? COLORS.WARNING :
    type === "danger"  ? COLORS.DANGER  :
    type === "primary" ? COLORS.PRIMARY :
    COLORS.INFO;

  return new EmbedBuilder()
    .setColor(color)
    .setFooter({ text: FOOTER })
    .setTimestamp();
}

function panelEmbed(title, lines = [], extraFields = []) {
  const e = baseEmbed("primary")
    .setTitle(title)
    .setDescription(lines.map(l => `• ${l}`).join("\n") || " ")
    .setAuthor({ name: BRAND });

  for (const f of extraFields) {
    e.addFields({ name: f.name, value: f.value, inline: !!f.inline });
  }
  return e;
}

function statusEmbed(title, desc, type="info") {
  return baseEmbed(type).setTitle(title).setDescription(desc);
}

module.exports = { baseEmbed, panelEmbed, statusEmbed };
