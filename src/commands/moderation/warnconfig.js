const { SlashCommandBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const { darkEmbed, okEmbed, errEmbed } = require('../../lib/embedStyle');
const { clampInt } = require('../../lib/modHelpers');
const { getGuildConfig, setGuildConfig } = require('../../lib/warns');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warnconfig')
    .setDescription('Configure the warn system.')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .addSubcommand(s => s.setName('view').setDescription('View current configuration'))
    .addSubcommand(s => s
      .setName('defaults')
      .setDescription('Set default and max points')
      .addIntegerOption(o => o.setName('defaultpoints').setDescription('Default points per warn').setRequired(true))
      .addIntegerOption(o => o.setName('maxpoints').setDescription('Max points (display)').setRequired(true)))
    .addSubcommand(s => s
      .setName('logchannel')
      .setDescription('Set mod-log channel (or clear)')
      .addChannelOption(o => o.setName('channel').setDescription('Text channel').addChannelTypes(ChannelType.GuildText).setRequired(false)))
    .addSubcommand(s => s
      .setName('autoactions')
      .setDescription('Set auto actions (JSON array)')
      .addStringOption(o => o.setName('json').setDescription('JSON array').setRequired(true))),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand(true);

    if (sub === 'view') {
      const cfg = getGuildConfig(interaction.guild.id);
      const e = darkEmbed('Warn Config')
        .setDescription(
          `**Default Points:** ${cfg.defaultPoints}\n` +
          `**Max Points:** ${cfg.maxPoints}\n` +
          `**Log Channel:** ${cfg.logChannelId ? `<#${cfg.logChannelId}>` : 'Not set'}\n` +
          `**Auto Actions:**\n` +
          cfg.autoActions.map(a => `- ${a.points} → ${a.action}${a.action === 'timeout' ? ` (${a.minutes||60}m)` : ''}`).join('\n')
        );
      return interaction.reply({ embeds: [e], ephemeral: true });
    }

    if (sub === 'defaults') {
      const dp = clampInt(interaction.options.getInteger('defaultpoints', true), 1, 100, 1);
      const mp = clampInt(interaction.options.getInteger('maxpoints', true), 1, 500, 10);
      const cfg = setGuildConfig(interaction.guild.id, { defaultPoints: dp, maxPoints: mp });
      return interaction.reply({ embeds: [okEmbed('Updated', `Default points: **${cfg.defaultPoints}**\nMax points: **${cfg.maxPoints}**`)], ephemeral: true });
    }

    if (sub === 'logchannel') {
      const ch = interaction.options.getChannel('channel');
      const cfg = setGuildConfig(interaction.guild.id, { logChannelId: ch ? ch.id : null });
      return interaction.reply({ embeds: [okEmbed('Updated', `Log channel: ${cfg.logChannelId ? `<#${cfg.logChannelId}>` : 'cleared'}`)], ephemeral: true });
    }

    if (sub === 'autoactions') {
      const raw = interaction.options.getString('json', true);
      let parsed;
      try { parsed = JSON.parse(raw); } catch { return interaction.reply({ embeds: [errEmbed('Invalid JSON array.')], ephemeral: true }); }
      if (!Array.isArray(parsed)) return interaction.reply({ embeds: [errEmbed('Auto actions must be a JSON array.')], ephemeral: true });

      const okActions = [];
      for (const a of parsed) {
        if (!a || typeof a !== 'object') continue;
        const points = Number(a.points);
        const action = String(a.action || '').toLowerCase();
        if (!Number.isFinite(points) || points < 1) continue;
        if (!['timeout', 'kick', 'ban'].includes(action)) continue;
        const obj = { points: Math.floor(points), action };
        if (action === 'timeout') obj.minutes = Math.max(1, Math.floor(Number(a.minutes) || 60));
        okActions.push(obj);
      }
      if (!okActions.length) return interaction.reply({ embeds: [errEmbed('No valid actions found.')], ephemeral: true });

      okActions.sort((a,b) => a.points - b.points);
      setGuildConfig(interaction.guild.id, { autoActions: okActions });
      return interaction.reply({ embeds: [okEmbed('Updated', `Auto actions set:\n${okActions.map(a => `- ${a.points} → ${a.action}${a.action==='timeout'?` (${a.minutes}m)`:''}`).join('\n')}`)], ephemeral: true });
    }
  },
};
