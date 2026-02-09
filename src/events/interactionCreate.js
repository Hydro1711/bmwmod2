const { Events } = require("discord.js");
const { statusEmbed } = require("../utils/embeds");

module.exports = (client, ctx) => {
  client.on(Events.InteractionCreate, async (interaction) => {
    try {
      if (interaction.isChatInputCommand()) {
        const cmd = client.commands.get(interaction.commandName);
        if (!cmd) return;
        await cmd.execute(interaction, ctx);
        return;
      }

      if (interaction.isButton() || interaction.isStringSelectMenu()) {
        // Route component interactions to /settings handler (single hub)
        const cmd = client.commands.get("settings");
        if (cmd?.handleComponent) {
          await cmd.handleComponent(interaction, ctx);
        } else {
          await interaction.reply({ ephemeral: true, embeds: [statusEmbed("Not ready", "Settings handler is missing.", "warning")] });
        }
      }
    } catch (e) {
      console.error(e);
      const msg = "Something went wrong while handling that interaction.";
      if (interaction.deferred || interaction.replied) {
        await interaction.followUp({ ephemeral: true, embeds: [statusEmbed("Error", msg, "danger")] }).catch(() => {});
      } else {
        await interaction.reply({ ephemeral: true, embeds: [statusEmbed("Error", msg, "danger")] }).catch(() => {});
      }
    }
  });
};
