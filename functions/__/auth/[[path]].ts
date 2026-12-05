import { proxyToFirebaseHosting } from "../../_firebaseProxy";

export const onRequest = async (context: { request: Request }): Promise<Response> => {
  return proxyToFirebaseHosting(context.request);
};
