import { NextRequest, NextResponse } from 'next/server';
import Pusher from 'pusher';

const appId = process.env.PUSHER_APP_ID;
const key = process.env.NEXT_PUBLIC_PUSHER_KEY;
const secret = process.env.PUSHER_SECRET;
const cluster = process.env.NEXT_PUBLIC_PUSHER_CLUSTER;

// If any credential is missing or is a placeholder, disable Pusher
const isPusherConfigured = appId && key && secret && cluster &&
  !appId.includes('your_app_id') &&
  !key.includes('your_pusher_key') &&
  !secret.includes('your_secret');

let pusherServer: Pusher | null = null;
if (isPusherConfigured) {
  pusherServer = new Pusher({
    appId,
    key,
    secret,
    cluster,
    useTLS: true,
  });
}

export async function POST(req: NextRequest) {
  if (!pusherServer) {
    // Silently ignore Pusher events in development without real keys
    return NextResponse.json({ success: false, message: 'Pusher not configured' });
  }
  const { channel, event, data } = await req.json();
  await pusherServer.trigger(channel, event, data);
  return NextResponse.json({ success: true });
}