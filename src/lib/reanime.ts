// src/lib/reanime.ts
export const REANIME_BASE = "https://reanime.cz";

const REANIME_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "application/json",
  "Accept-Language": "en-US,en;q=0.9",
  Referer: `${REANIME_BASE}/`,
};

export interface FlixServer {
  serverName: string;
  dataLink: string;
}

export async function getFlixServers(anilistId: number, episode: number): Promise<FlixServer[]> {
  const url = `${REANIME_BASE}/api/flix/${anilistId}/${episode}`;
  try {
    const res = await fetch(url, {
      headers: REANIME_HEADERS,
      next: { revalidate: 300 },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const servers = Array.isArray(data?.servers) ? data.servers : [];
    return servers
      .filter((s: any) => typeof s?.dataLink === "string" && s.dataLink.startsWith("https://flixcloud.cc/e/"))
      .map((s: any) => ({
        serverName: String(s.serverName || "").trim(),
        dataLink: String(s.dataLink).trim(),
      }));
  } catch (e) {
    console.error("[reanime] getFlixServers error:", e);
    return [];
  }
}

export function orderFlixServers(servers: FlixServer[]): FlixServer[] {
  return [...servers].sort((a, b) => {
    const rank = (n: string) => {
      const u = n.toUpperCase();
      if (u === "HD-2") return 0;
      if (u.includes("HD-2")) return 1;
      if (u === "HD-1") return 2;
      if (u.includes("HD-1")) return 3;
      return 4;
    };
    return rank(a.serverName) - rank(b.serverName);
  });
}
