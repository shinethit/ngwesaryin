export interface PushCronEnv {
  PUSH_CRON_ENDPOINT?: string;
  PUSH_CRON_SECRET?: string;
}

export default {
  async scheduled(
    controller: { scheduledTime: number; cron: string },
    env: PushCronEnv,
    _ctx: { waitUntil(p: Promise<unknown>): void },
  ): Promise<void> {
    const endpoint = (env.PUSH_CRON_ENDPOINT || 'https://www.ngwesaryin.cc.cd/api/push/cron').trim();
    const secret = (env.PUSH_CRON_SECRET || '').trim();
    if (!secret) {
      console.error(JSON.stringify({ event: 'push_cron_skip', reason: 'missing_secret', cron: controller.cron }));
      return;
    }

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ scheduledTime: controller.scheduledTime, cron: controller.cron }),
    });

    const summary = await res.text().catch(() => '');
    console.log(
      JSON.stringify({
        event: 'push_cron_complete',
        status: res.status,
        ok: res.ok,
        cron: controller.cron,
        summary: summary.slice(0, 500),
      }),
    );
  },

  async fetch(): Promise<Response> {
    return new Response(JSON.stringify({ service: 'ngwesaryin-push-cron', status: 'ok' }), {
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
    });
  },
};
