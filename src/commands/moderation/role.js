const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { okEmbed, errEmbed, darkEmbed } = require('../../lib/embedStyle');
const { canActOnMember } = require('../../lib/modHelpers');
const { getGuildConfig } = require('../../lib/warns');
const { sendModLog } = require('../../lib/modLog');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('role')
    .setDescription('Add or remove a role from a member.')
    .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
    .addSubcommand(s => s
      .setName('add')
      .setDescription('Add a role')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false)))
    .addSubcommand(s => s
      .setName('remove')
      .setDescription('Remove a role')
      .addUserOption(o => o.setName('user').setDescription('User').setRequired(true))
      .addRoleOption(o => o.setName('role').setDescription('Role').setRequired(true))
      .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(false))),
  async execute(interaction) {
    const sub = interaction.options.getSubcommand(true);
    const user = interaction.options.getUser('user', true);
    const role = interaction.options.getRole('role', true);
    const reason = interaction.options.getString('reason') || 'No reason provided';

    const member = await interaction.guild.members.fetch(user.id).catch(() => null);
    if (!member) return interaction.reply({ embeds: [errEmbed('That user is not in this server.')], ephemeral: true });

    const me = interaction.guild.members.me;
    if (!canActOnMember(me, member)) return interaction.reply({ embeds: [errEmbed('I can’t edit that member (hierarchy).')], ephemeral: true });
    if (me.roles.highest.comparePositionTo(role) <= 0) return interaction.reply({ embeds: [errEmbed('I can’t manage that role (it is higher than or equal to my top role).')], ephemeral: true });

    try {
      if (sub === 'add') {
        await member.roles.add(role, reason);
        await interaction.reply({ embeds: [okEmbed('Role Added', `Added ${role} to <@${user.id}>.`)] });
      } else {
        await member.roles.remove(role, reason);
        await interaction.reply({ embeds: [okEmbed('Role Removed', `Removed ${role} from <@${user.id}>.`)] });
      }

      const cfg = getGuildConfig(interaction.guild.id);
      await sendModLog(interaction, cfg, darkEmbed(`Mod Log • Role ${sub === 'add' ? 'Add' : 'Remove'}`).setDescription(`**Moderator:** <@${interaction.user.id}>\n**User:** <@${user.id}>\n**Role:** ${role}\n**Reason:** ${reason}`));
    } catch {
      return interaction.reply({ embeds: [errEmbed('Could not change role (missing perms).')], ephemeral: true });
    }
  },
};
