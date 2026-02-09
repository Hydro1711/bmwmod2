const fs = require("fs");
const path = require("path");

function walk(dir) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) out.push(...walk(full));
    else if (ent.isFile() && ent.name.endsWith(".js")) out.push(full);
  }
  return out;
}

function loadCommands() {
  const dir = path.join(__dirname, "commands");
  const files = walk(dir);

  const commands = new Map();
  for (const f of files) {
    const mod = require(f);
    if (!mod?.data?.name || typeof mod.execute !== "function") continue;
    commands.set(mod.data.name, mod);
  }
  return commands;
}

module.exports = { loadCommands };
