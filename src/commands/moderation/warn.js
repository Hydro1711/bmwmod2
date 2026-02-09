const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { errEmbed, darkEmbed, okEmbed } = require('../../lib/embedStyle');
const { clampInt, canActOnMember } = require('../../lib/modHelpers');
const { getGuildConfig, addWarn, sumPoints, nextAutoAction } = require('../../lib/warns');
const { sendModLog } = require('../../lib/modLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('warn')
    .setDescription('Warn a member (points + auto actions).')
    .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
    // ✅ Required options FIRST
    .addUserOption(o => o.setName('user').setDescription('User to warn').setRequired(true))
    .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true))
    // ✅ Optional options AFTER
    .addIntegerOption(o => o.setName('points').setDescription('Points (optional)').setRequired(false))
    .addStringOption(o => o.setName('evidence').setDescription('Optional evidence link').setRequired(false)),

  async execute(interaction) {
    const user = interaction.options.getUser('user', true);
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    const reason = interaction.options.getString('reason', true);
    const cfg = getGuildConfig(interaction.guild.id);

    let points = interaction.options.getInteger('points');
    points = points == null ? cfg.defaultPoints : clampInt(points, 1, 100, cfg.defaultPoints);
    const evidence = interaction.options.getString('evidence');

    if (member) {
      const me = interaction.guild.members.me;
      if (!canActOnMember(me, member)) {
        return interaction.reply({ embeds: [errEmbed('I can’t act on that member (role hierarchy).')], ephemeral: true });
      }
    }

    const warn = addWarn({
      guildId: interaction.guild.id,
      userId: user.id,
      moderatorId: interaction.user.id,
      reason,
      points,
      evidence: evidence || null,
    });

    const total = sumPoints(interaction.guild.id, user.id);
    const action = nextAutoAction(cfg, total);

    const e = darkEmbed('Warned')
      .setDescription(
        `**User:** <@${user.id}>` +
        `\n**Points:** +${points} (Total: **${total}**)` +
        `\n**Reason:** ${reason}` +
        `\n**Warn ID:** \`${warn.id}\`` +
        (evidence ? `\n**Evidence:** ${evidence}` : '')
      );

    await interaction.reply({ embeds: [e] });

    await sendModLog(
      interaction,
      cfg,
      darkEmbed('Mod Log • Warn').setDescription(
        `**Moderator:** <@${interaction.user.id}>` +
        `\n**User:** <@${user.id}>` +
        `\n**Points:** +${points} (Total: **${total}**)` +
        `\n**Reason:** ${reason}` +
        `\n**Warn ID:** \`${warn.id}\``
      )
    );

    if (!action || !member) return;

    try {
      if (action.action === 'timeout') {
        const mins = Number(action.minutes) || 60;
        await member.timeout(mins * 60 * 1000, `Auto action: reached ${total} points`);
        await interaction.followUp({
          embeds: [okEmbed('Auto Action', `Timed out <@${user.id}> for **${mins} minutes** (reached **${total}** points).`)]
        });
      } else if (action.action === 'kick') {
        await member.kick(`Auto action: reached ${total} points`);
        await interaction.followUp({
          embeds: [okEmbed('Auto Action', `Kicked <@${user.id}> (reached **${total}** points).`)]
        });
      } else if (action.action === 'ban') {
        await interaction.guild.members.ban(user.id, { reason: `Auto action: reached ${total} points` });
        await interaction.followUp({
          embeds: [okEmbed('Auto Action', `Banned <@${user.id}> (reached **${total}** points).`)]
        });
      }
    } catch {}
  },
};
