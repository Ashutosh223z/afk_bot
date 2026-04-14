const { Client, GatewayIntentBits } = require("discord.js");

const PREFIX = "t";
const AFK_TIME = 5 * 60 * 1000; // 5 minutes

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMembers
  ]
});

const afkEnabled = new Map();
const users = new Map();

client.on("ready", () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});


// 📩 COMMAND HANDLER
client.on("messageCreate", (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/ +/);
  const cmd = args.shift().toLowerCase();

  // 🟢 Ping command
  if (cmd === "ping") {
    message.reply("🏓 Pong!");
  }

  // 🟡 Enable AFK system
  if (cmd === "afk") {
    afkEnabled.set(message.guild.id, true);
    message.reply("✅ AFK system enabled!");
  }
});


// 🔊 VOICE TRACKING
client.on("voiceStateUpdate", (oldState, newState) => {
  const member = newState.member;
  const guildId = newState.guild.id;

  if (!afkEnabled.get(guildId)) return;

  if (!newState.channel) {
    users.delete(member.id);
    return;
  }

  users.set(member.id, Date.now());

  setTimeout(async () => {
    if (!users.has(member.id)) return;

    const last = users.get(member.id);

    if (Date.now() - last >= AFK_TIME) {
      const afkChannel = newState.guild.afkChannel;

      if (afkChannel && member.voice.channel) {
        try {
          await member.voice.setChannel(afkChannel);
          console.log(`🔁 ${member.user.tag} moved to AFK`);
        } catch (err) {
          console.log(err);
        }
      }
    }
  }, AFK_TIME);
});


client.login(process.env.TOKEN);