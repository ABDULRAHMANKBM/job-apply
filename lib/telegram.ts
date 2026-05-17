import { env } from './env';
import type { Job } from './types';

export async function sendTelegram(message: string) {
  const token = env.telegramBotToken();
  const chatId = env.telegramChatId();
  if (!token || !chatId) return { ok: false, skipped: true };
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: message,
      parse_mode: 'HTML',
      disable_web_page_preview: false
    })
  });
  if (!res.ok) throw new Error(`Telegram failed: ${res.status} ${await res.text()}`);
  return res.json();
}

export function jobMessage(job: Job, mode: 'manual' | 'applied') {
  const salary = job.salary_min || job.salary_max ? `
💰 Salary: ${job.salary_min || '?'} - ${job.salary_max || '?'} ${job.currency || ''}` : '';
  const proof = mode === 'applied' ? `
✅ Applied proof: ${escapeHtml(job.proof_url || job.proof_note || 'Saved in JobPilot')}` : '';
  const matched = job.matched_keywords?.length ? `
🎯 Matched: ${job.matched_keywords.join(', ')}` : '';
  return [
    mode === 'applied' ? '✅ <b>Auto-applied job</b>' : '🚀 <b>Job match found</b>',
    `
<b>${escapeHtml(job.title)}</b>`,
    `
🏢 ${escapeHtml(job.company || 'Unknown company')}`,
    `
📍 ${escapeHtml(job.location || 'Unknown location')}`,
    `
⭐ Score: ${job.score || 0}/100`,
    salary,
    matched,
    proof,
    `
🔗 ${escapeHtml(job.url)}`
  ].join('');
}

function escapeHtml(input: string) {
  return input.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c] || c));
}
