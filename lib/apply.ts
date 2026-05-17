import { env } from './env';
import type { Job } from './types';

export async function tryAutoApply(job: Job): Promise<{ applied: boolean; proof_url?: string; proof_note?: string }> {
  const webhook = env.autoApplyWebhookUrl();
  if (!webhook) {
    return {
      applied: false,
      proof_note: 'Auto-apply enabled but AUTO_APPLY_WEBHOOK_URL is not configured. Job saved as ready_to_apply.'
    };
  }

  const res = await fetch(webhook, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ job })
  });

  if (!res.ok) {
    return { applied: false, proof_note: `Apply provider failed with status ${res.status}` };
  }

  const json = await res.json().catch(() => ({}));
  return {
    applied: Boolean(json.applied ?? true),
    proof_url: json.proof_url,
    proof_note: json.proof_note || 'Application submitted by configured apply provider.'
  };
}
