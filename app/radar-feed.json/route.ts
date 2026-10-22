// Static JSON for the scam radar (exported as /radar-feed.json). The radar fetches it when it scrolls into view,
// so the Safety and Check pages only carry the summary and the newest records in their HTML.
import { NextResponse } from 'next/server';
import { getRadarFeed } from '@/lib/radar-feed';

export const dynamic = 'force-static';

export function GET() {
  return NextResponse.json(getRadarFeed());
}
