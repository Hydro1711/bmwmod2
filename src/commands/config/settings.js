const {
  SlashCommandBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  PermissionFlagsBits
} = require("discord.js");

const { panelEmbed, statusEmbed } = require("../../utils/embeds");
const { requireUserPerms } = require("../../utils/permissions");

const PAGES = ["overview", "antiraid", "antispam", "logging", "moderation"];

function makeNavRow(page) {
  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId(`set:page:overview`).setLabel("Overview").setStyle(page==="overview"?ButtonStyle.Primary:ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`set:page:antiraid`).setLabel("Anti-Raid").setStyle(page==="antiraid"?ButtonStyle.Primary:ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`set:page:antispam`).setLabel("Anti-Spam").setStyle(page==="antispam"?ButtonStyle.Primary:ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`set:page:logging`).setLabel("Logging").setStyle(page==="logging"?ButtonStyle.Primary:ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId(`set:page:moderation`).setLabel("Moderation").setStyle(page==="moderation"?ButtonStyle.Primary:ButtonStyle.Secondary),
  );
  return row;
}

function toggleRow(keys, settings) {
  const row = new ActionRowBuilder();
  for (const { key, label } of keys) {
    const on = !!settings[key];
    row.addComponents(
      new ButtonBuilder()
        .setCustomId(`set:toggle:${key}`)
        .setLabel(`${label}: ${on ? "ON" : "OFF"}`)
        .setStyle(on ? ButtonStyle.Success : ButtonStyle.Secondary)
    );
  }
  return row;
}

function render(interaction, settings, page="overview") {
  if (page === "overview") {
    const lines = [
      `Anti-Raid: ${settings.antiRaidEnabled ? "ON" : "OFF"} (threshold ${settings.joinThreshold}/${settings.joinWindowSeconds}s)`,
      `Raid Action: ${settings.raidAction} (${settings.raidTimeoutMinutes}m)`,
      `Min Account Age: ${settings.minAccountAgeHours}h`,
      `Anti-Invite: ${settings.antiInviteEnabled ? "ON" : "OFF"}`,
      `Mention Spam: ${settings.antiMentionEnabled ? "ON" : "OFF"} (>= ${settings.mentionThreshold})`,
      `Burst Spam: ${settings.antiBurstEnabled ? "ON" : "OFF"} (${settings.burstMessages}/${settings.burstSeconds}s)`,
      `Repeat Spam: ${settings.antiRepeatEnabled ? "ON" : "OFF"} (${settings.repeatThreshold}/${settings.repeatWindowSeconds}s)`,
      `Log Channel: ${settings.logChannelId ? `<#${settings.logChannelId}>` : "Not set"}`
    ];
    const embed = panelEmbed("Settings Panel", lines);
    return { embeds: [embed], components: [makeNavRow(page)] };
  }

  if (page === "antiraid") {
    const embed = panelEmbed("Anti-Raid", [
      `Enabled: ${settings.antiRaidEnabled ? "ON" : "OFF"}`,
      `Join Window: ${settings.joinWindowSeconds}s`,
      `Join Threshold: ${settings.joinThreshold}`,
      `Raid Mode: ${settings.raidModeMinutes} min`,
      `Min Account Age: ${settings.minAccountAgeHours}h`,
      `Action: ${settings.raidAction}`,
      `Timeout: ${settings.raidTimeoutMinutes} min`,
      `Quarantine Role: ${settings.quarantineRoleId ? `<@&${settings.quarantineRoleId}>` : "Not set"}`
    ]);

    const toggles = toggleRow([
      { key: "antiRaidEnabled", label: "Anti-Raid" }
    ], settings);

    const select = new StringSelectMenuBuilder()
      .setCustomId("set:select:raidAction")
      .setPlaceholder("Raid action…")
      .addOptions(
        { label: "Timeout", value: "timeout", description: "Timeout new joins during raid mode" },
        { label: "Quarantine Role", value: "quarantine", description: "Add a quarantine role to new joins" },
        { label: "None", value: "none", description: "Only log, do not take action" },
      );

    const row2 = new ActionRowBuilder().addComponents(select);

    const row3 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("set:edit:joinWindowSeconds:+1").setLabel("+1s").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:joinWindowSeconds:-1").setLabel("-1s").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:joinThreshold:+1").setLabel("+Threshold").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:joinThreshold:-1").setLabel("-Threshold").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:raidModeMinutes:+5").setLabel("+5m").setStyle(ButtonStyle.Secondary),
    );

    const row4 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("set:edit:minAccountAgeHours:+12").setLabel("+12h age").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:minAccountAgeHours:-12").setLabel("-12h age").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:raidTimeoutMinutes:+5").setLabel("+5m timeout").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:raidTimeoutMinutes:-5").setLabel("-5m timeout").setStyle(ButtonStyle.Secondary),
    );

    return { embeds: [embed], components: [makeNavRow(page), toggles, row2, row3, row4] };
  }

  if (page === "antispam") {
    const embed = panelEmbed("Anti-Spam", [
      `Invite Blocking: ${settings.antiInviteEnabled ? "ON" : "OFF"}`,
      `Mention Spam: ${settings.antiMentionEnabled ? "ON" : "OFF"} (>= ${settings.mentionThreshold})`,
      `Burst Spam: ${settings.antiBurstEnabled ? "ON" : "OFF"} (${settings.burstMessages}/${settings.burstSeconds}s)`,
      `Repeat Spam: ${settings.antiRepeatEnabled ? "ON" : "OFF"} (${settings.repeatThreshold}/${settings.repeatWindowSeconds}s)`
    ]);

    const toggles1 = toggleRow([
      { key: "antiInviteEnabled", label: "Anti-Invite" },
      { key: "antiMentionEnabled", label: "Mentions" },
      { key: "antiBurstEnabled", label: "Burst" },
      { key: "antiRepeatEnabled", label: "Repeat" }
    ], settings);

    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("set:edit:mentionThreshold:+1").setLabel("+mention").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:mentionThreshold:-1").setLabel("-mention").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:burstMessages:+1").setLabel("+burst msgs").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:burstMessages:-1").setLabel("-burst msgs").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:burstSeconds:+1").setLabel("+burst sec").setStyle(ButtonStyle.Secondary),
    );

    const row3 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("set:edit:burstSeconds:-1").setLabel("-burst sec").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:repeatThreshold:+1").setLabel("+repeat").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:repeatThreshold:-1").setLabel("-repeat").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:repeatWindowSeconds:+1").setLabel("+repeat sec").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:repeatWindowSeconds:-1").setLabel("-repeat sec").setStyle(ButtonStyle.Secondary),
    );

    return { embeds: [embed], components: [makeNavRow(page), toggles1, row2, row3] };
  }

  if (page === "logging") {
    const embed = panelEmbed("Logging", [
      `Log Channel: ${settings.logChannelId ? `<#${settings.logChannelId}>` : "Not set"}`
    ]);

    const select = new StringSelectMenuBuilder()
      .setCustomId("set:select:logChannelId")
      .setPlaceholder("Pick a log channel…")
      .addOptions(
        ...interaction.guild.channels.cache
          .filter(c => c.isTextBased() && !c.isThread())
          .map(c => ({ label: `#${c.name}`, value: c.id }))
          .slice(0, 25)
      );

    const row = new ActionRowBuilder().addComponents(select);

    const row2 = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("set:clear:logChannelId").setLabel("Clear log channel").setStyle(ButtonStyle.Danger)
    );

    return { embeds: [embed], components: [makeNavRow(page), row, row2] };
  }

  if (page === "moderation") {
    const embed = panelEmbed("Moderation Defaults", [
      `Default Timeout: ${settings.defaultTimeoutMinutes} min`
    ]);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder().setCustomId("set:edit:defaultTimeoutMinutes:+1").setLabel("+1m").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:defaultTimeoutMinutes:-1").setLabel("-1m").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:defaultTimeoutMinutes:+5").setLabel("+5m").setStyle(ButtonStyle.Secondary),
      new ButtonBuilder().setCustomId("set:edit:defaultTimeoutMinutes:-5").setLabel("-5m").setStyle(ButtonStyle.Secondary),
    );

    return { embeds: [embed], components: [makeNavRow(page), row] };
  }

  return { embeds: [statusEmbed("Settings", "Unknown page.", "warning")], components: [makeNavRow("overview")] };
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName("settings")
    .setDescription("Open the Bmw Assistant settings panel")
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild),

  async execute(interaction, ctx) {
    const chk = requireUserPerms(interaction, [PermissionFlagsBits.ManageGuild]);
    if (!chk.ok) return interaction.reply({ ephemeral: true, embeds: [statusEmbed("No permission", chk.reason, "danger")] });

    const settings = ctx.getSettings(interaction.guildId);
    const payload = render(interaction, settings, "overview");
    await interaction.reply({ ephemeral: true, ...payload });
  },

  async handleComponent(interaction, ctx) {
    if (!interaction.inGuild()) return interaction.reply({ ephemeral: true, embeds: [statusEmbed("Server only", "Use this inside a server.", "warning")] });

    const chk = requireUserPerms(interaction, [PermissionFlagsBits.ManageGuild]);
    if (!chk.ok) return interaction.reply({ ephemeral: true, embeds: [statusEmbed("No permission", chk.reason, "danger")] });

    const [root, action, key, arg] = interaction.customId.split(":");

    let settings = ctx.getSettings(interaction.guildId);

    if (root !== "set") return;

    if (action === "page") {
      const page = key;
      const payload = render(interaction, settings, page);
      return interaction.update(payload);
    }

    if (action === "toggle") {
      const next = {};
      next[key] = !settings[key];
      settings = ctx.setSettings(interaction.guildId, next);
      const page = "overview";
      const payload = render(interaction, settings, page);
      return interaction.update(payload);
    }

    if (action === "edit") {
      const delta = parseInt(arg, 10);
      const current = Number(settings[key] ?? 0);
      const nextVal = Math.max(0, current + delta);

      const clamp = (k, v) => {
        const caps = {
          joinWindowSeconds: 60,
          joinThreshold: 50,
          raidModeMinutes: 180,
          minAccountAgeHours: 720,
          raidTimeoutMinutes: 1440,
          mentionThreshold: 50,
          burstMessages: 30,
          burstSeconds: 30,
          repeatThreshold: 30,
          repeatWindowSeconds: 60,
          defaultTimeoutMinutes: 1440
        };
        return Math.min(v, caps[k] ?? v);
      };

      settings = ctx.setSettings(interaction.guildId, { [key]: clamp(key, nextVal) });
      const payload = render(interaction, settings, "overview");
      return interaction.update(payload);
    }

    if (action === "clear") {
      settings = ctx.setSettings(interaction.guildId, { [key]: null });
      const payload = render(interaction, settings, "logging");
      return interaction.update(payload);
    }

    if (action === "select") {
      const value = interaction.values?.[0];

      if (key === "raidAction") {
        settings = ctx.setSettings(interaction.guildId, { raidAction: value });
        const payload = render(interaction, settings, "antiraid");
        return interaction.update(payload);
      }

      if (key === "logChannelId") {
        settings = ctx.setSettings(interaction.guildId, { logChannelId: value });
        const payload = render(interaction, settings, "logging");
        return interaction.update(payload);
      }

      return interaction.reply({ ephemeral: true, embeds: [statusEmbed("Unknown select", "That setting isn't supported yet.", "warning")] });
    }

    return interaction.reply({ ephemeral: true, embeds: [statusEmbed("Unknown action", "That button isn't supported yet.", "warning")] });
  }
};
