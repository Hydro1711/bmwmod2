const { getSettings, setSettings } = require("./db");

function makeCtx(client) {
  return {
    client,
    getSettings,
    setSettings,
    raidState: new Map(),   // guildId -> { until: ms }
    joinBuckets: new Map(), // guildId -> [timestamps]
    spamBuckets: new Map(), // guildId:userId -> { msgTimes: [], lastMsg: { content, times: [] } }
  };
}

module.exports = { makeCtx };
