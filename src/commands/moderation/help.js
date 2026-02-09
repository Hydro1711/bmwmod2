const {
  SlashCommandBuilder,
  ActionRowBuilder,
  StringSelectMenuBuilder,
  ButtonBuilder,
  ButtonStyle,
  ComponentType,
  PermissionFlagsBits,
} = require('discord.js');

const { darkEmbed, errEmbed } = require('../../lib/embedStyle');
const { getGuildConfig } = require('../../lib/warns');

const CATS = {
  moderation: {
    label: 'Moderation',
    desc: 'Member actions, channel tools, and staff utilities.',
    emoji: '🛡️',
    perms: ['Kick Members', 'Ban Members', 'Moderate Members', 'Manage Messages', 'Manage Channels', 'Manage Roles'],
    pages: [
      {
        title: 'Member Actions',
        lines: [
          '`/ban` — ban a user',
          '`/unban` — unban by user ID',
          '`/kick` — kick a member',
          '`/timeout` — timeout a member',
          '`/untimeout` — remove timeout',
        ],
      },
      {
        title: 'Channel Tools',
        lines: [
          '`/purge` — bulk delete messages (1–100)',
          '`/lock` — lock current channel',
          '`/unlock` — unlock current channel',
          '`/slowmode` — set channel slowmode',
        ],
      },
      {
        title: 'Roles / Nicknames / Staff',
        lines: [
          '`/nickname` — set/clear nickname',
          '`/role add` — add role to member',
          '`/role remove` — remove role from member',
          '`/say` — send an announcement embed',
        ],
      },
    ],
  },

  warnings: {
    label: 'Warnings',
    desc: 'Advanced points-based warning system with auto escalation.',
    emoji: '⚠️',
    perms: ['Moderate Members', 'Administrator (for config)'],
    pages: [
      {
        title: 'Warn Commands',
        lines: [
          '`/warn` — add points + reason (+ optional evidence)',
          '`/warnings` — view warns + total points',
          '`/delwarn` — delete by warn ID',
          '`/clearwarnings` — wipe a user’s warns',
        ],
      },
      {
        title: 'Configuration',
        lines: [
          '`/warnconfig view` — view current settings',
          '`/warnconfig defaults` — set default/max points',
          '`/warnconfig logchannel` — set mod-log channel',
          '`/warnconfig autoactions` — set escalation thresholds',
        ],
      },
      {
        title: 'How Auto Actions Work',
        lines: [
          'Total points are summed from all warnings.',
          'When total points reaches a threshold, the highest matching action triggers:',
          '• `timeout` (minutes) / `kick` / `ban`',
          'Tip: keep your bot role above staff roles it needs to act on.',
        ],
      },
    ],
  },

  utilities: {
    label: 'Utilities',
    desc: 'Quick help, info, and quality-of-life.',
    emoji: '🧰',
    perms: ['Use Application Commands'],
    pages: [
      {
        title: 'Utility',
        lines: [
          '`/help` — this menu (interactive)',
          'Tip: keep mod-log + staff roles set properly for clean moderation.',
        ],
      },
    ],
  },

  setup: {
    label: 'Setup',
    desc: 'Do this once to make everything work smoothly.',
    emoji: '⚙️',
    perms: ['Administrator'],
    pages: [
      {
        title: 'Recommended Setup',
        lines: [
          '**1)** Put the bot role above the roles it needs to moderate.',
          '**2)** Give the bot: Moderate Members, Kick Members, Ban Members, Manage Messages, Manage Roles, Manage Channels.',
          '**3)** Set your log channel: `/warnconfig logchannel #mod-logs`',
          '**4)** Tune escalation: `/warnconfig autoactions`',
        ],
      },
      {
        title: 'Common Issues',
        lines: [
          '**Commands not showing:** redeploy and ensure correct CLIENT_ID + GUILD_ID.',
          '**Missing Access:** bot not in server / wrong IDs / missing scope.',
          '**Can’t timeout/ban:** role hierarchy or missing permissions.',
        ],
      },
    ],
  },
};

function buildEmbed(interaction, catKey, pageIndex) {
  const cat = CATS[catKey];
  const page = cat.pages[pageIndex];

  const e = darkEmbed(`Bmw Assistant • Help • ${cat.label}`)
    .setDescription(`${cat.desc}\n\n**Section:** ${page.title}\n${page.lines.map(x => `• ${x}`).join('\n')}`)
    .setFooter({ text: `Category: ${cat.label} • Page ${pageIndex + 1}/${cat.pages.length}` });

  // Permission hints
  if (cat.perms?.length) {
    e.addFields({
      name: 'Typical permissions needed',
      value: cat.perms.map(p => `• ${p}`).join('\n'),
      inline: false,
    });
  }

  // Show current guild config when in warnings/setup
  if (interaction.guild && (catKey === 'warnings' || catKey === 'setup')) {
    const cfg = getGuildConfig(interaction.guild.id);
    e.addFields({
      name: 'Current warn settings (this server)',
      value:
        `Default points: **${cfg.defaultPoints}**\n` +
        `Max points: **${cfg.maxPoints}**\n` +
        `Log channel: ${cfg.logChannelId ? `<#${cfg.logChannelId}>` : 'Not set'}\n` +
        `Auto actions:\n` +
        cfg.autoActions.map(a => `• ${a.points} → ${a.action}${a.action === 'timeout' ? ` (${a.minutes || 60}m)` : ''}`).join('\n'),
      inline: false,
    });
  }

  return e;
}

function buildComponents(state) {
  const { catKey, pageIndex } = state;
  const cat = CATS[catKey];

  const select = new StringSelectMenuBuilder()
    .setCustomId('help:cat')
    .setPlaceholder('Choose a help category…')
    .addOptions(
      Object.entries(CATS).map(([key, v]) => ({
        label: v.label,
        value: key,
        description: v.desc.slice(0, 90),
        emoji: v.emoji,
        default: key === catKey,
      }))
    );

  const prev = new ButtonBuilder()
    .setCustomId('help:prev')
    .setLabel('Prev')
    .setStyle(ButtonStyle.Secondary)
    .setDisabled(pageIndex <= 0);

  const next = new ButtonBuilder()
    .setCustomId('help:next')
    .setLabel('Next')
    .setStyle(ButtonStyle.Secondary)
    .setDisabled(pageIndex >= cat.pages.length - 1);

  const quickConfig = new ButtonBuilder()
    .setCustomId('help:cfg')
    .setLabel('Warn Config')
    .setStyle(ButtonStyle.Primary);

  const close = new ButtonBuilder()
    .setCustomId('help:close')
    .setLabel('Close')
    .setStyle(ButtonStyle.Danger);

  const row1 = new ActionRowBuilder().addComponents(select);
  const row2 = new ActionRowBuilder().addComponents(prev, next, quickConfig, close);

  return [row1, row2];
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('help')
    .setDescription('Interactive help panel (Components v2).'),

  async execute(interaction) {
    if (!interaction.inGuild()) {
      return interaction.reply({ embeds: [errEmbed('Use this command in a server.')], ephemeral: true });
    }

    // Initial state
    let state = { catKey: 'moderation', pageIndex: 0 };

    const message = await interaction.reply({
      embeds: [buildEmbed(interaction, state.catKey, state.pageIndex)],
      components: buildComponents(state),
      ephemeral: true,
      fetchReply: true,
    });

    const collector = message.createMessageComponentCollector({
      componentType: ComponentType.ActionRow, // collector will still capture buttons/selects below
      time: 2 * 60 * 1000,
    });

    // Better collector (captures all component interactions)
    const anyCollector = message.createMessageComponentCollector({
      time: 2 * 60 * 1000,
    });

    anyCollector.on('collect', async (i) => {
      // Lock UI to command author
      if (i.user.id !== interaction.user.id) {
        return i.reply({ content: 'This help panel isn’t for you.', ephemeral: true });
      }

      try {
        if (i.customId === 'help:close') {
          anyCollector.stop('closed');
          return i.update({ components: [], embeds: [buildEmbed(interaction, state.catKey, state.pageIndex)] });
        }

        if (i.customId === 'help:prev') {
          state.pageIndex = Math.max(0, state.pageIndex - 1);
          return i.update({
            embeds: [buildEmbed(interaction, state.catKey, state.pageIndex)],
            components: buildComponents(state),
          });
        }

        if (i.customId === 'help:next') {
          const max = CATS[state.catKey].pages.length - 1;
          state.pageIndex = Math.min(max, state.pageIndex + 1);
          return i.update({
            embeds: [buildEmbed(interaction, state.catKey, state.pageIndex)],
            components: buildComponents(state),
          });
        }

        if (i.customId === 'help:cfg') {
          // Just a convenience: switch to warnings category + config page
          state.catKey = 'warnings';
          state.pageIndex = 1; // config page
          return i.update({
            embeds: [buildEmbed(interaction, state.catKey, state.pageIndex)],
            components: buildComponents(state),
          });
        }

        if (i.customId === 'help:cat') {
          const val = i.values?.[0];
          if (!val || !CATS[val]) return i.deferUpdate();
          state.catKey = val;
          state.pageIndex = 0;
          return i.update({
            embeds: [buildEmbed(interaction, state.catKey, state.pageIndex)],
            components: buildComponents(state),
          });
        }

        return i.deferUpdate();
      } catch {
        // If interaction expired or Discord hiccup
        return;
      }
    });

    anyCollector.on('end', async () => {
      // disable components when the collector ends
      try {
        await interaction.editReply({
          components: [],
        });
      } catch {}
    });
  },
};
