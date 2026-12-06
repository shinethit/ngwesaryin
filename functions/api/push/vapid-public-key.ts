import { jsonResponse } from '../../_passkeyConfig';
import { isPushServerConfigured, type PushEnv } from '../../_pushConfig';

export const onRequestGet = async (context: {
  request: Request;
  env: PushEnv;
}): Promise<Response> => {
  const { env } = context;
  const configured = isPushServerConfigured(env);
  return jsonResponse({
    configured,
    publicKey: configured ? (env.VAPID_PUBLIC_KEY || '').trim() : null,
  });
};
