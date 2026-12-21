import { NextResponse } from "next/server";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const text = (searchParams.get("text") || "").trim().slice(0, 195);
    const lang = searchParams.get("lang") === "bn" ? "bn" : "en";

    if (!text) {
      return new NextResponse("Missing text", { status: 400 });
    }

    const googleTtsUrl = `https://google.com{encodeURIComponent(
      text
    )}&tl=${lang}`;

    const audioRes = await fetch(googleTtsUrl, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
    });

    if (!audioRes.ok) {
      return new NextResponse("TTS fetch failed", { status: 502 });
    }

    const arrayBuffer = await audioRes.arrayBuffer();
    return new NextResponse(arrayBuffer, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return new NextResponse("Server TTS error", { status: 500 });
  }
}
