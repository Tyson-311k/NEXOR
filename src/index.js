require('dotenv').config();
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  PermissionFlagsBits,
  AttachmentBuilder,
} = require('discord.js');
const { addXp, getRank, getLeaderboard } = require('./levels');
const { createRankCard, createAnimatedRankCard } = require('./rankCard');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
  client.user.setActivity('Xb • اكتب P عشان تشوف لفلك');
});

// ---------- Welcome new members (set WELCOME_CHANNEL_ID in .env to enable) ----------
client.on('guildMemberAdd', async (member) => {
  if (!process.env.WELCOME_CHANNEL_ID) return;
  const channel = member.guild.channels.cache.get(process.env.WELCOME_CHANNEL_ID);
  if (!channel) return;
  const embed = new EmbedBuilder()
    .setTitle('أهلاً بك! 👋')
    .setDescription(`مرحباً ${member}، نورت سيرفر **${member.guild.name}**`)
    .setColor(0x57f287)
    .setTimestamp();
  channel.send({ embeds: [embed] }).catch(() => {});
});

// ---------- Rank card (professional image, with embed fallback) ----------
async function buildRankReply(user, guildId) {
  const info = getRank(guildId, user.id);
  const cardData = {
    username: user.username,
    avatarUrl: user.displayAvatarURL({ extension: 'png', size: 256 }),
    level: info.level,
    rank: info.rank,
    currentLevelXp: info.currentLevelXp,
    nextLevelXp: info.nextLevelXp,
    progress: info.progress,
    totalXp: info.xp,
    messages: info.messages,
  };
  // Animated card first (logo -> loading -> reveal), then still PNG, then embed.
  try {
    const gif = await createAnimatedRankCard(cardData);
    return { files: [new AttachmentBuilder(gif, { name: 'rank-card.gif' })] };
  } catch (animErr) {
    console.error('Animated rank card failed, trying still image:', animErr.message);
  }
  try {
    const png = await createRankCard(cardData);
    const file = new AttachmentBuilder(png, { name: 'rank.png' });
    return { files: [file] };
  } catch (err) {
    console.error('Rank card image failed, falling back to embed:', err.message);
    const embed = new EmbedBuilder()
      .setTitle(`بطاقة ${user.username} — bexl`)
      .setThumbnail(user.displayAvatarURL())
      .setColor(0x2563eb)
      .addFields(
        { name: 'اللفل', value: String(info.level), inline: true },
        { name: 'الترتيب', value: `#${info.rank}`, inline: true },
        { name: 'XP الحالي', value: `${info.currentLevelXp} / ${info.nextLevelXp}`, inline: true },
        { name: 'مجموع XP', value: String(info.xp), inline: true },
        { name: 'رسائلك', value: String(info.messages), inline: true },
        { name: 'التقدم للفل الجاي', value: `${Math.floor(info.progress * 100)}%`, inline: true },
      )
      .setTimestamp();
    return { embeds: [embed] };
  }
}

// ---------- Leveling: XP from writing + text commands ----------
const xpCooldown = new Map(); // userId -> timestamp
const XP_COOLDOWN_MS = 60_000;

client.on('messageCreate', async (message) => {
  if (message.author.bot || !message.guild) return;

  const content = message.content.trim().toLowerCase();

  // Text commands: P  /  !p  /  !rank  /  !level  -> show your rank card
  // Main command per owner request: just write "P" in chat (content is lowercased above, so "P" and "p" both match)
  if (content === 'p' || content === '!p' || content === '!rank' || content === '!level' || content === '!لفل') {
    const reply = await buildRankReply(message.author, message.guild.id);
    await message.reply(reply).catch(() => {});
    return;
  }
  if (content.startsWith('!')) return; // other commands don't earn XP

  // Earn XP by chatting (15-25 XP, once per minute)
  const key = `${message.guild.id}:${message.author.id}`;
  const now = Date.now();
  if (now - (xpCooldown.get(key) || 0) < XP_COOLDOWN_MS) return;
  xpCooldown.set(key, now);

  const amount = 15 + Math.floor(Math.random() * 11);
  const { leveledUp, newLevel } = addXp(message.guild.id, message.author.id, amount);

  if (leveledUp) {
    const embed = new EmbedBuilder()
      .setTitle('🎉 لفل جديد!')
      .setDescription(`مبروك ${message.author}، وصلت **لفل ${newLevel}** في سيرفر **bexl**\nاكتب \`P\` عشان تشوف بطاقتك`)
      .setColor(0x2563eb)
      .setThumbnail(message.author.displayAvatarURL())
      .setTimestamp();
    // Announce in the level-up room if set, otherwise in the current channel
    const target =
      (process.env.LEVELUP_CHANNEL_ID &&
        message.guild.channels.cache.get(process.env.LEVELUP_CHANNEL_ID)) ||
      message.channel;
    target.send({ embeds: [embed] }).catch(() => {});
  }
});

// ---------- Slash commands ----------
client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const { commandName } = interaction;

  try {
    if (commandName === 'ping') {
      await interaction.reply(`🏓 Pong! التأخير: ${client.ws.ping}ms`);
    }

    if (commandName === 'help') {
      const embed = new EmbedBuilder()
        .setTitle('أوامر بوت Xb')
        .setColor(0x5865f2)
        .addFields(
          { name: 'اكتب P أو /rank', value: 'بطاقة لفلك و XP في صورة احترافية' },
          { name: '/leaderboard', value: 'أعلى الأعضاء لفل في السيرفر' },
          { name: '/ping', value: 'يختبر سرعة استجابة البوت' },
          { name: '/help', value: 'يعرض هذه القائمة' },
          { name: '/server', value: 'معلومات عن السيرفر' },
          { name: '/userinfo', value: 'معلومات عن عضو' },
          { name: '/say', value: 'يخلي البوت يقول رسالتك' },
          { name: '/clear', value: 'يمسح عدد من الرسائل (للإدارة فقط)' },
        )
        .setTimestamp();
      await interaction.reply({ embeds: [embed], ephemeral: true });
    }

    if (commandName === 'rank') {
      const user = interaction.options.getUser('user') || interaction.user;
      await interaction.deferReply();
      const reply = await buildRankReply(user, interaction.guild.id);
      await interaction.editReply(reply);
    }

    if (commandName === 'leaderboard') {
      const top = getLeaderboard(interaction.guild.id, 10);
      if (!top.length) {
        await interaction.reply({ content: 'لسه ما فيه أحد جمع XP. اكتب في الشات وابدأ!', ephemeral: true });
      } else {
        const lines = top.map(
          (e, i) => `**${i + 1}.** <@${e.userId}> — لفل **${e.level}** • ${e.xp} XP`,
        );
        const embed = new EmbedBuilder()
          .setTitle('🏆 أعلى الأعضاء — bexl')
          .setDescription(lines.join('\n'))
          .setColor(0xfacc15)
          .setTimestamp();
        await interaction.reply({ embeds: [embed] });
      }
    }

    if (commandName === 'server') {
      const g = interaction.guild;
      const embed = new EmbedBuilder()
        .setTitle(g.name)
        .setColor(0xfee75c)
        .addFields(
          { name: 'الأعضاء', value: String(g.memberCount), inline: true },
          { name: 'تاريخ الإنشاء', value: g.createdAt.toLocaleDateString('ar-SA'), inline: true },
        )
        .setTimestamp();
      await interaction.reply({ embeds: [embed] });
    }

    if (commandName === 'userinfo') {
      const user = interaction.options.getUser('user') || interaction.user;
      const embed = new EmbedBuilder()
        .setTitle(user.username)
        .setThumbnail(user.displayAvatarURL())
        .setColor(0xeb459e)
        .addFields(
          { name: 'الآيدي', value: user.id, inline: true },
          { name: 'تاريخ إنشاء الحساب', value: user.createdAt.toLocaleDateString('ar-SA'), inline: true },
        )
        .setTimestamp();
      await interaction.reply({ embeds: [embed] });
    }

    if (commandName === 'say') {
      const text = interaction.options.getString('text', true);
      await interaction.reply({ content: 'تم ✅', ephemeral: true });
      await interaction.channel.send(text);
    }

    if (commandName === 'clear') {
      if (!interaction.memberPermissions.has(PermissionFlagsBits.ManageMessages)) {
        return interaction.reply({ content: 'ما عندك صلاحية إدارة الرسائل.', ephemeral: true });
      }
      const amount = interaction.options.getInteger('amount', true);
      await interaction.channel.bulkDelete(amount, true);
      await interaction.reply({ content: `تم مسح ${amount} رسالة.`, ephemeral: true });
    }
  } catch (err) {
    console.error(err);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({ content: 'صار خطأ، حاول مرة ثانية.', ephemeral: true }).catch(() => {});
    }
  }
});

if (!process.env.DISCORD_TOKEN) {
  console.error('❌ DISCORD_TOKEN غير موجود في ملف .env');
  process.exit(1);
}

// Auto-register slash commands on startup (when CLIENT_ID + GUILD_ID are set),
// so hosting (e.g. Railway) needs no separate deploy step.
(async () => {
  if (process.env.CLIENT_ID && process.env.GUILD_ID) {
    try {
      const { registerCommands } = require('./deploy-commands');
      await registerCommands(process.env.DISCORD_TOKEN, process.env.CLIENT_ID, process.env.GUILD_ID);
      console.log('✅ Slash commands registered');
    } catch (err) {
      console.error('⚠️ Slash command registration failed (bot will still start):', err.message);
    }
  }
  await client.login(process.env.DISCORD_TOKEN);
})();
