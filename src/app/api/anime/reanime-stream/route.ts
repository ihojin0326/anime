// src/app/api/anime/reanime-stream/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getFlixServers, orderFlixServers } from "@/lib/reanime";

export async function GET(request: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const anilistId = parseInt(searchParams.get("anilistId") || "", 10);
  const episode = parseInt(searchParams.get("ep") || "", 10);

  if (!anilistId || !episode) {
    return NextResponse.json(
      { success: false, message: "Missing anilistId or ep" },
      { status: 400 }
    );
  }

  const servers = await getFlixServers(anilistId, episode);
  if (servers.length === 0) {
    return NextResponse.json(
      { success: false, message: "No FlixCloud servers found" },
      { status: 404 }
    );
  }

  const ordered = orderFlixServers(servers);

  return NextResponse.json(
    {
      success: true,
      anilistId,
      episode,
      servers: ordered,
    },
    { headers: { "Cache-Control": "private, no-store" } }
  );
}
