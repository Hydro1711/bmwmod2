const { Events, PermissionsBitField } = require("discord.js");
const { statusEmbed } = require("../utils/embeds");

function inRaidMode(ctx, guildId) {
  const state = ctx.raidState.get(guildId);
  return state && state.until > Date.now();
}

function setRaidMode(ctx, guildId, minutes) {
  ctx.raidState.set(guildId, { until: Date.now() + minutes * 60_000 });
}

module.exports = (client, ctx) => {
  client.on(Events.GuildMemberAdd, async (member) => {
    const guildId = member.guild.id;
    const s = ctx.getSettings(guildId);

    if (!s.antiRaidEnabled) return;

    // Track join timestamps
    const now = Date.now();
    const bucket = ctx.joinBuckets.get(guildId) || [];
    bucket.push(now);
    const windowMs = s.joinWindowSeconds * 1000;
    const fresh = bucket.filter(t => now - t <= windowMs);
    ctx.joinBuckets.set(guildId, fresh);

    // Trigger raid mode
    if (fresh.length >= s.joinThreshold && !inRaidMode(ctx, guildId)) {
      setRaidMode(ctx, guildId, s.raidModeMinutes);

      const ch = s.logChannelId ? member.guild.channels.cache.get(s.logChannelId) : null;
      if (ch && ch.isTextBased()) {
        ch.send({ embeds: [statusEmbed("Raid Mode Enabled", `Detected **${fresh.length}** joins in **${s.joinWindowSeconds}s**.\nRaid Mode will remain for **${s.raidModeMinutes} min**.`, "warning")] })
          .catch(() => {});
      }
    }

    // Account age gate
    const accountAgeHours = (now - member.user.createdTimestamp) / 3_600_000;
    const underAge = accountAgeHours < s.minAccountAgeHours;

    const raid = inRaidMode(ctx, guildId);

    // Action if raid mode or under-age
    if (!(raid || underAge)) return;

    const reasonParts = [];
    if (raid) reasonParts.push("Raid Mode");
    if (underAge) reasonParts.push(`Account age < ${s.minAccountAgeHours}h`);

    const reason = `Bmw Assistant: ${reasonParts.join(" + ")}`;

    try {
      if (s.raidAction === "timeout") {
        const minutes = s.raidTimeoutMinutes || 30;
        await member.timeout(minutes * 60_000, reason).catch(() => {});
      } else if (s.raidAction === "quarantine" && s.quarantineRoleId) {
        const role = member.guild.roles.cache.get(s.quarantineRoleId);
        if (role) await member.roles.add(role, reason).catch(() => {});
      }
    } catch {}

    // Log
    const log = s.logChannelId ? member.guild.channels.cache.get(s.logChannelId) : null;
    if (log && log.isTextBased()) {
      log.send({ embeds: [statusEmbed("Join Protection", `Applied **${s.raidAction}** to ${member} (${member.user.tag}).\nReason: ${reason}`, "info")] })
        .catch(() => {});
    }
  });
};
