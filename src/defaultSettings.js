module.exports = {
  logChannelId: null,

  // Anti-raid
  antiRaidEnabled: true,
  joinWindowSeconds: 10,     // window length
  joinThreshold: 6,          // joins within window triggers raid mode
  raidModeMinutes: 15,       // how long raid mode stays enabled after trigger
  minAccountAgeHours: 24,    // brand-new accounts get action

  // Actions in raid mode / on join
  raidAction: "timeout",     // timeout | quarantine | none
  raidTimeoutMinutes: 30,
  quarantineRoleId: null,

  // Anti-spam
  antiInviteEnabled: true,
  antiMentionEnabled: true,
  mentionThreshold: 8,
  antiBurstEnabled: true,
  burstMessages: 7,
  burstSeconds: 6,
  antiRepeatEnabled: true,
  repeatWindowSeconds: 10,
  repeatThreshold: 5,

  // Moderation defaults
  defaultTimeoutMinutes: 10
};
