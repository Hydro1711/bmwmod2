require("dotenv").config();
const { Client, GatewayIntentBits, Partials, Collection } = require("discord.js");
const { loadCommands } = require("./loader");
const { makeCtx } = require("./context");

const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error("Missing DISCORD_TOKEN in .env");
  process.exit(1);
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildModeration
  ],
  partials: [Partials.Channel]
});

const ctx = makeCtx(client);
client.commands = new Collection();
for (const [name, cmd] of loadCommands()) client.commands.set(name, cmd);

client.once("clientReady", () => {
  console.log(`Logged in as ${client.user.tag}`);

  // ✅ Heartbeat ping every 5 minutes
  setInterval(async () => {
    try {
      const ping = client.ws.ping;
      console.log(`[Heartbeat] Bot alive | WS Ping: ${ping}ms | ${new Date().toISOString()}`);
    } catch (err) {
      console.error("Heartbeat error:", err);
    }
  }, 5 * 60 * 1000);
});

// Prevent crashes from killing the worker
process.on("unhandledRejection", console.error);
process.on("uncaughtException", console.error);

require("./events/interactionCreate")(client, ctx);
require("./events/guildMemberAdd")(client, ctx);
require("./events/messageCreate")(client, ctx);

client.login(token);
