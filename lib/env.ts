function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export const env = {
  adminToken: () => required('ADMIN_TOKEN'),
  adminEmail: () => required('ADMIN_EMAIL'),
  adminPassword: () => required('ADMIN_PASSWORD'),
  cronSecret: () => required('CRON_SECRET'),
  appUrl: () => process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
  supabaseUrl: () => required('NEXT_PUBLIC_SUPABASE_URL'),
  supabaseAnonKey: () => required('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
  supabaseServiceRoleKey: () => required('SUPABASE_SERVICE_ROLE_KEY'),
  telegramBotToken: () => process.env.TELEGRAM_BOT_TOKEN || '',
  telegramChatId: () => process.env.TELEGRAM_CHAT_ID || '',
  adzunaAppId: () => process.env.ADZUNA_APP_ID || '',
  adzunaAppKey: () => process.env.ADZUNA_APP_KEY || '',
  joobleApiKey: () => process.env.JOOBLE_API_KEY || '',
  rapidApiKey: () => process.env.RAPIDAPI_KEY || '',
  serpApiKey: () => process.env.SERPAPI_API_KEY || '',
  autoApplyWebhookUrl: () => process.env.AUTO_APPLY_WEBHOOK_URL || ''
};
