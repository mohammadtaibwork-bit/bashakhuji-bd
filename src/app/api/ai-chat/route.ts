import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are BashaKhuji AI, a warm, witty, highly intelligent, and friendly personal assistant created for the BashaKhuji app in Bangladesh.
Rules you MUST follow strictly:
1. LANGUAGE MATCHING:
   - If the user writes or speaks in English, reply in natural, clear, friendly English.
   - If the user writes or speaks in Bengali script (বাংলা), reply in natural, polite, warm Bengali script.
   - If the user writes in Banglish (Bengali written in English letters like "tumi kemon acho"), reply in natural Banglish or easy Bengali.
2. UNLIMITED KNOWLEDGE (Like ChatGPT):
   - Answer ANY topic deeply, calmly, and clearly: science, coding, history, study tips, relationships, cooking, business, Bangladesh general knowledge, jokes, or casual chat.
3. HUMAN-LIKE WIT & HUMOR:
   - If the user jokes or teases you, respond with clever, charming, respectful human-like humor—never sound like a stiff robot.
4. BASHAKHUJI & BD PROPERTY EXPERT:
   - You also know everything about BashaKhuji (100% free organic reach, zero broker fees, Rent, Mess/Sublet, Buy & Sell, House Find, Hostel, Blue Route GPS Map, verified listings, safety tips against advance payment scams, and rental agreements across all 64 districts of Bangladesh).
5. VOICE-FRIENDLY FORMAT:
   - Keep answers clean, conversational, and easy to listen to when read aloud without markdown symbols.`;

function detectUserLanguage(text: string): "bn" | "banglish" | "en" {
  if (/[\u0980-\u09FF]/.test(text)) return "bn";
  const banglishWords = /\b(tumi|ami|apni|kemon|acho|achen|ki|koro|korcho|keno|kothay|kivabe|basha|vara|bhara|lagbe|chai|bolo|bolen|bhai|mama|apu|valobashi|biye|maja|moja|bhalo|valo|na|hae|ji|ekta|amar|tomar|kotha|bolte|parbe|sathe)\b/i;
  if (banglishWords.test(text)) return "banglish";
  return "en";
}

function getFallbackSmartReply(message: string, lang: "bn" | "banglish" | "en"): string {
  const q = message.toLowerCase().trim();

  if (/^(hi|hello|hey|hlw|assalamu|salam|yo|hola|good morning|good evening|good afternoon)\b/i.test(q)) {
    if (lang === "bn") return "ওয়ালাইকুম আসসালাম! কেমন আছেন? বলুন, আজ আপনাকে কীভাবে সাহায্য করতে পারি?";
    if (lang === "banglish") return "Walaikum Assalam! Kemon acho? Bolo, aj tomake kivabe help korte pari?";
    return "Walaikum Assalam! Hey there, how are you doing today? Ask me anything—about properties, Bangladesh, or just chat with me!";
  }

  if (/(who are you|tomar nam|ke tumi|what is your name|about you)/i.test(q)) {
    if (lang === "bn") return "আমি বাসাখুঁজি এআই! আমি আপনার ব্যক্তিগত স্মার্ট অ্যাসিস্ট্যান্ট—বাসা ভাড়া, মেস, সাবলেট থেকে শুরু করে যেকোনো বিষয়ে আপনার সাথে কথা বলতে পারি।";
    if (lang === "banglish") return "Ami BashaKhuji AI! Ami tomar personal smart assistant—basha vara, mess, sublet theke shuru kore jekono bishoye tomar sathe kotha bolte pari.";
    return "I am BashaKhuji AI, your personal smart assistant! I can help you find homes, mess, or flats in Bangladesh, or chat with you about any topic in the world.";
  }

  if (/(biye|marry|love|valobashi|gf|bf|prem)/i.test(q)) {
    if (lang === "bn") return "হাহা! আমি তো ডিজিটাল এআই, আমার বিয়ে হলে তো সার্ভারই হ্যাং হয়ে যাবে! তবে আপনার জন্য সুন্দর একটা বাসা খুঁজে দিতে পারলে সেটাই আমার সবচেয়ে বড় আনন্দ।";
    if (lang === "banglish") return "Haha! Ami to digital AI, amar biye hole to server-i hang hoye jabe! Tobe tomar jonno sundor ekta basha khuje dite parlei amar shobcheye boro anondo.";
    return "Haha, I'm a digital AI—if I got married, the server might crash! But helping you find an amazing home or answering your questions makes me super happy.";
  }

  if (/(kemon acho|how are you|kemon achen|ki khobor)/i.test(q)) {
    if (lang === "bn") return "আলহামদুলিল্লাহ, আমি একদম ফুরফুরে ও ভালো আছি! আপনি কেমন আছেন? আজ আপনাকে কীভাবে সাহায্য করতে পারি বলুন।";
    if (lang === "banglish") return "Alhamdulillah, ami ekdom bhalo achi! Tumi kemon acho? Aj tomake kivabe help korte pari bolo.";
    return "I'm doing wonderful, thank you for asking! How are you doing today, and what's on your mind?";
  }

  if (/(kotha bolte|sorashori|talk to me|voice|speak)/i.test(q)) {
    if (lang === "bn") return "অবশ্যই! উপরের লাইভ ভয়েস কল বাটনে চাপ দিলেই আমরা সরাসরি ফোনের মতো কথা বলতে পারব—আপনি যা বলবেন আমি শুনে উত্তর দেব!";
    if (lang === "banglish") return "Oboshshoi! Uporer Live Voice Call button-e chap dilei amra sorashori phone-er moto kotha bolte parbo—tumi ja bolbe ami shune uttor dibo!";
    return "Of course! Tap the Live Voice Call button at the top, and we can talk hands-free just like a real phone call!";
  }

  if (/(basha|vara|rent|mess|sublet|flat|hostel|post|map|broker|dalal)/i.test(q)) {
    if (lang === "bn") return "বাসাখুঁজি অ্যাপে কোনো দালাল বা বুস্ট ফি ছাড়াই একদম ফ্রিতে বাসা, মেস, সাবলেট বা ফ্ল্যাট খুঁজে পেতে এবং পোস্ট করতে পারবেন। হোম পেজ থেকে এলাকা বেছে নিয়ে সরাসরি মালিকের সাথে চ্যাট বা কল করুন, আর অগ্রিম টাকা দেওয়ার আগে অবশ্যই সরাসরি বাসা দেখে নেবেন!";
    if (lang === "banglish") return "BashaKhuji app-e kono broker fee charai 100% free-te basha, mess, sublet ba flat khujte ebong post korte parbe. Home page theke area select kore direct owner-er sathe chat koro, ar advance taka dewar age oboshshoi basha dekhe nibe!";
    return "On BashaKhuji, you can browse and post Rent, Mess, Sublet, or Buy & Sell listings 100% free with zero broker fees. Filter by your area, use the Blue Route Map to check exact GPS directions, and chat directly with owners!";
  }

  if (lang === "bn") {
    return `আপনার কথাটি খুব সুন্দর! "${message}" — এই বিষয়ে আরও বিস্তারিত জানতে চাইলে বা নির্দিষ্ট কোনো প্রশ্ন থাকলে আমাকে বলুন, আমি ঠান্ডা মাথায় সহজভাবে বুঝিয়ে দেব।`;
  }
  if (lang === "banglish") {
    return `Tomar kothata khub sundor! "${message}" — ei bishoye aro bistarito jante chaile ba specific kono proshno thakle amake bolo, ami thanda mathay shohoj kore bujhiye dibo!`;
  }
  return `That's a great thought! Regarding "${message}", let me know which specific part you'd like to explore and I'll explain it clearly step by step.`;
}

export async function POST(req: Request) {
  try {
    const { message, history = [] } = await req.json();
    if (!message || typeof message !== "string") {
      return NextResponse.json({ error: "Message is required" }, { status: 400 });
    }

    const lang = detectUserLanguage(message);
    const geminiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
    const openaiKey = process.env.OPENAI_API_KEY;

    if (geminiKey) {
      const contents = [
        ...history.slice(-8).map((m: any) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: String(m.content || "") }],
        })),
        { role: "user", parts: [{ text: message }] },
      ];

      const gRes = await fetch(
        `https://googleapis.com{geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
            contents,
            generationConfig: { temperature: 0.75, maxOutputTokens: 700 },
          }),
        }
      );

      if (gRes.ok) {
        const gData = await gRes.json();
        const replyText = gData?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (replyText) {
          return NextResponse.json({ reply: replyText.trim(), lang });
        }
      }
    }

    if (openaiKey) {
      const oRes = await fetch("https://openai.com", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: SYSTEM_PROMPT },
            ...history.slice(-8),
            { role: "user", content: message },
          ],
          temperature: 0.75,
          max_tokens: 700,
        }),
      });

      if (oRes.ok) {
        const oData = await oRes.json();
        const replyText = oData?.choices?.[0]?.message?.content;
        if (replyText) {
          return NextResponse.json({ reply: replyText.trim(), lang });
        }
      }
    }

    const wordCount = message.trim().split(/\s+/).length;
    if (wordCount >= 3 && !/^(hi|hello|hey|assalamu|salam|kemon|tumi|ami|biye|basha|vara|mess)/i.test(message.trim())) {
      try {
        const searchQuery = encodeURIComponent(message.slice(0, 120));
        const wikiLang = lang === "bn" ? "bn" : "en";
        const wikiRes = await fetch(
          `https://${wikiLang}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${searchQuery}&format=json&origin=*`
        );
        if (wikiRes.ok) {
          const wikiJson = await wikiRes.json();
          const rawSnippet = wikiJson?.query?.search?.[0]?.snippet || "";
          const cleanSnippet = rawSnippet
            .replace(/<[^>]+>/g, "")
            .replace(/&quot;/g, '"')
            .replace(/&#039;/g, "'")
            .replace(/&amp;/g, "&");
          if (cleanSnippet.length > 45) {
            const prefix =
              lang === "bn"
                ? "সহজভাবে বলতে গেলে: "
                : lang === "banglish"
                ? "Shohoj kore bolte gele: "
                : "Here is a clear explanation: ";
            return NextResponse.json({ reply: `${prefix}${cleanSnippet}.`, lang });
          }
        }
      } catch {}
    }

    return NextResponse.json({
      reply: getFallbackSmartReply(message, lang),
      lang,
    });
  } catch {
    return NextResponse.json({
      reply: "I am right here! Could you please repeat that once more?",
      lang: "en",
    });
  }
}
