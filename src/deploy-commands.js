require('dotenv').config();
const { REST, Routes, SlashCommandBuilder } = require('discord.js');

const commands = [
  new SlashCommandBuilder()
    .setName('rank')
    .setDescription('بطاقة لفلك و XP في صورة احترافية')
    .addUserOption((o) => o.setName('user').setDescription('العضو').setRequired(false)),
  new SlashCommandBuilder().setName('leaderboard').setDescription('أعلى الأعضاء لفل في السيرفر'),
  new SlashCommandBuilder().setName('ping').setDescription('يختبر سرعة استجابة البوت'),
  new SlashCommandBuilder().setName('help').setDescription('يعرض أوامر البوت'),
  new SlashCommandBuilder().setName('server').setDescription('معلومات عن السيرفر'),
  new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('معلومات عن عضو')
    .addUserOption((o) => o.setName('user').setDescription('العضو').setRequired(false)),
  new SlashCommandBuilder()
    .setName('say')
    .setDescription('يخلي البوت يقول رسالتك')
    .addStringOption((o) => o.setName('text').setDescription('الرسالة').setRequired(true)),
  new SlashCommandBuilder()
    .setName('clear')
    .setDescription('يمسح عدد من الرسائل (للإدارة فقط)')
    .addIntegerOption((o) =>
      o.setName('amount').setDescription('عدد الرسائل من 1 إلى 100').setRequired(true).setMinValue(1).setMaxValue(100),
    ),
].map((c) => c.toJSON());

async function registerCommands(token, clientId, guildId) {
  const rest = new REST({ version: '10' }).setToken(token);
  await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
}

module.exports = { commands, registerCommands };

// Run directly: npm run deploy
if (require.main === module) {
  (async () => {
    if (!process.env.CLIENT_ID || !process.env.GUILD_ID) {
      console.error('❌ لازم تضيف CLIENT_ID و GUILD_ID في ملف .env');
      process.exit(1);
    }
    console.log('جارٍ تسجيل أوامر السلاش...');
    await registerCommands(process.env.DISCORD_TOKEN, process.env.CLIENT_ID, process.env.GUILD_ID);
    console.log('✅ تم تسجيل الأوامر بنجاح');
  })().catch((err) => {
    console.error(err);
    process.exit(1);
  });
}
