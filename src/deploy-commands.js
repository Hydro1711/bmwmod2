// src/deploy-commands.js
const fs = require('fs');
const path = require('path');
const { REST, Routes } = require('discord.js');
require('dotenv').config();

const commands = [];
const commandsPath = path.join(__dirname, 'commands');

function walk(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p);
    else if (ent.isFile() && ent.name.endsWith('.js')) {
      const cmd = require(p);
      if (cmd?.data?.toJSON) commands.push(cmd.data.toJSON());
    }
  }
}

walk(commandsPath);

(async () => {
  try {
    if (!process.env.DISCORD_TOKEN || !process.env.CLIENT_ID || !process.env.GUILD_ID) {
      throw new Error('Missing DISCORD_TOKEN, CLIENT_ID, or GUILD_ID in .env');
    }

    console.log(`Found ${commands.length} command(s).`);

    const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

    // Register to a single server (instant)
    await rest.put(
      Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID),
      { body: commands }
    );

    console.log('✅ Deployed guild commands successfully.');
  } catch (err) {
    console.error('❌ Deploy failed:', err);
    process.exit(1);
  }
})();
