const { Events } = require("discord.js");
const { statusEmbed } = require("../utils/embeds");

const INVITE_RE = /(discord\.gg|discord\.com\/invite)\/[a-z0-9-]+/i;

function key(guildId, userId) {
  return `${guildId}:${userId}`;
}

function pushTime(arr, t, windowMs) {
  arr.push(t);
  while (arr.length && t - arr[0] > windowMs) arr.shift();
}

module.exports = (client, ctx) => {
  client.on(Events.MessageCreate, async (message) => {
    if (!message.guild) return;
    if (message.author.bot) return;

    const guildId = message.guild.id;
    const s = ctx.getSettings(guildId);

    // Mods bypass
    const member = message.member;
    if (member?.permissions?.has("ModerateMembers")) return;

    const log = s.logChannelId ? message.guild.channels.cache.get(s.logChannelId) : null;

    // Anti-invite
    if (s.antiInviteEnabled && INVITE_RE.test(message.content)) {
      await message.delete().catch(() => {});
      if (log?.isTextBased()) {
        log.send({ embeds: [statusEmbed("Invite Blocked", `Deleted an invite link from ${message.author}.`, "warning")] }).catch(() => {});
      }
      return;
    }

    // Mention spam
    if (s.antiMentionEnabled) {
      const mentionCount = (message.content.match(/<@!?\d+>/g) || []).length;
      if (mentionCount >= s.mentionThreshold) {
        await message.delete().catch(() => {});
        await message.member?.timeout(10 * 60_000, "Bmw Assistant: mention spam").catch(() => {});
        if (log?.isTextBased()) {
          log.send({ embeds: [statusEmbed("Mention Spam", `Timed out ${message.author} for mention spam (**${mentionCount}** mentions).`, "danger")] }).catch(() => {});
        }
        return;
      }
    }

    const k = key(guildId, message.author.id);
    const st = ctx.spamBuckets.get(k) || { msgTimes: [], last: { content: "", times: [] } };
    const now = Date.now();

    // Burst spam
    if (s.antiBurstEnabled) {
      pushTime(st.msgTimes, now, s.burstSeconds * 1000);
      if (st.msgTimes.length >= s.burstMessages) {
        await message.member?.timeout(10 * 60_000, "Bmw Assistant: message burst spam").catch(() => {});
        if (log?.isTextBased()) {
          log.send({ embeds: [statusEmbed("Burst Spam", `Timed out ${message.author} for sending **${st.msgTimes.length}** msgs in **${s.burstSeconds}s**.`, "danger")] }).catch(() => {});
        }
      }
    }

    // Repeat spam
    if (s.antiRepeatEnabled) {
      const c = message.content.trim();
      if (c && c === st.last.content) {
        pushTime(st.last.times, now, s.repeatWindowSeconds * 1000);
        if (st.last.times.length >= s.repeatThreshold) {
          await message.member?.timeout(10 * 60_000, "Bmw Assistant: repeated messages").catch(() => {});
          if (log?.isTextBased()) {
            log.send({ embeds: [statusEmbed("Repeat Spam", `Timed out ${message.author} for repeating the same message.`, "danger")] }).catch(() => {});
          }
        }
      } else {
        st.last.content = c;
        st.last.times = [now];
      }
    }

    ctx.spamBuckets.set(k, st);
  });
};
