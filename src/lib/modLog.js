async function sendModLog(interaction, cfg, embed) {
  try {
    if (!cfg.logChannelId) return;
    const ch = await interaction.guild.channels.fetch(cfg.logChannelId).catch(() => null);
    if (!ch) return;
    await ch.send({ embeds: [embed] }).catch(() => {});
  } catch {}
}
module.exports = { sendModLog };
