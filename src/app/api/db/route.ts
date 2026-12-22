import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const PROJECT_REF = "yscunjnlrkhloayeitjc";
const supabaseUrl =
  process.env.NEXT_PUBLIC_SUPABASE_URL || `https://${PROJECT_REF}.supabase.co`;
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlzY3Vuam5scmtobG9heWVpdGpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyODY2OTQsImV4cCI6MjExMjg2MjY5NH0.r57C72_P-iK7fLY1ihF-8RxmqUtlyDTG9PAf43zROMY";

const supabase = createClient(supabaseUrl, supabaseAnonKey);

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();
const RATE_LIMIT_WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_MINUTE = 110;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = rateLimitMap.get(ip);
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (record.count >= MAX_REQUESTS_PER_MINUTE) {
    return false;
  }
  record.count += 1;
  return true;
}

function sanitizeText(input: any, maxLen = 2000): string {
  if (typeof input !== "string") return "";
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]*>?/gm, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+=/gi, "")
    .trim()
    .slice(0, maxLen);
}

function validateMediaArray(images: any[]): string[] {
  if (!Array.isArray(images)) return [];
  return images
    .filter(
      (img) =>
        typeof img === "string" &&
        img.length > 25 &&
        img.length < 5_000_000 &&
        (img.startsWith("data:image/") ||
          img.startsWith("data:video/") ||
          img.startsWith("https://"))
    )
    .slice(0, 10);
}

export async function POST(req: Request) {
  try {
    const clientIp =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "local-client";

    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        { error: "Too many requests. Please slow down and try again shortly." },
        { status: 429 }
      );
    }

    const rawBody = await req.text();
    if (rawBody.length > 14_000_000) {
      return NextResponse.json(
        { error: "Upload too large. Max 14MB total per post (up to 10 photos/videos)." },
        { status: 413 }
      );
    }

    const { action, payload } = JSON.parse(rawBody);
    if (action === "heartbeat_online") {
      const user_name = sanitizeText(payload?.user_name, 80);
      if (!user_name) return NextResponse.json({ ok: false });

      await supabase.from("properties").upsert(
        [
          {
            id: `online_${user_name}`,
            owner_name: user_name,
            title: String(Date.now()),
            description: "online",
            category: "__SYSTEM_ONLINE__",
            property_type: "System",
            price: 0,
            division: "Dhaka",
            district: "Dhaka",
            thana: "Dhaka",
            specific_area: "",
            lat: 23.6943,
            lng: 90.4357,
            beds: 1,
            baths: 1,
            sqft: 500,
            images: [],
            is_verified: true,
          },
        ],
        { onConflict: "id" }
      );

      const { data: activeRows } = await supabase
        .from("properties")
        .select("owner_name, title")
        .eq("category", "__SYSTEM_ONLINE__");

      const now = Date.now();
      const onlineUsers = (activeRows || [])
        .filter((r: any) => now - Number(r.title || 0) <= 75000)
        .map((r: any) => r.owner_name);

      return NextResponse.json({ onlineUsers });
    }

    if (action === "push_remote_notification") {
      const to_user = sanitizeText(payload?.to_user, 80);
      const from_user = sanitizeText(payload?.from_user, 80);
      const type = sanitizeText(payload?.type, 40) || "Updates";
      const title = sanitizeText(payload?.title, 160) || "New Activity";
      const desc = sanitizeText(payload?.desc, 400);

      if (!to_user || to_user === from_user) return NextResponse.json({ ok: true });

      const notifId = `notif_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      await supabase.from("properties").insert([
        {
          id: notifId,
          owner_name: to_user,
          title,
          description: JSON.stringify({
            type,
            desc,
            from_user: from_user || "Member",
            createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }),
          category: "__SYSTEM_NOTIF__",
          property_type: "System",
          price: 0,
          division: "Dhaka",
          district: "Dhaka",
          thana: "Dhaka",
          specific_area: "",
          lat: 23.6943,
          lng: 90.4357,
          beds: 1,
          baths: 1,
          sqft: 500,
          images: [],
          is_verified: true,
        },
      ]);

      return NextResponse.json({ ok: true });
    }

    if (action === "get_remote_notifications") {
      const user_name = sanitizeText(payload?.user_name, 80);
      if (!user_name) return NextResponse.json({ data: [] });

      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("category", "__SYSTEM_NOTIF__")
        .eq("owner_name", user_name)
        .order("created_at", { ascending: false })
        .limit(25);

      const formatted = (data || []).map((row: any) => {
        let meta: any = {};
        try {
          meta = JSON.parse(row.description || "{}");
        } catch {}
        return {
          id: row.id,
          type: meta.type || "Updates",
          title: row.title || "Notification",
          desc: meta.desc || "",
          time: meta.createdAt || "Just now",
          unread: row.is_verified === true,
        };
      });

      return NextResponse.json({ data: formatted });
    }

    if (action === "mark_remote_notifications_read") {
      const user_name = sanitizeText(payload?.user_name, 80);
      if (user_name) {
        await supabase
          .from("properties")
          .update({ is_verified: false })
          .eq("category", "__SYSTEM_NOTIF__")
          .eq("owner_name", user_name);
      }
      return NextResponse.json({ ok: true });
    }
    if (action === "save_site_media") {
      const { heroSlides = [], popularAreas = [] } = payload || {};

      for (let i = 0; i < heroSlides.length; i++) {
        const s = heroSlides[i];
        if (!s || s.image === undefined) continue;
        const validImg = validateMediaArray(s.image ? [s.image] : []);
        await supabase.from("properties").upsert(
          [
            {
              id: `site_banner_${i}`,
              owner_name: "BashaKhuji System",
              title: sanitizeText(s.subtitle, 150),
              description: String(s.id || i + 1),
              category: "__SYSTEM_BANNER__",
              property_type: "System",
              price: i,
              division: "Dhaka",
              district: "Dhaka",
              thana: "Dhaka",
              specific_area: "",
              lat: 23.6943,
              lng: 90.4357,
              beds: 1,
              baths: 1,
              sqft: 500,
              images: validImg,
              is_verified: true,
            },
          ],
          { onConflict: "id" }
        );
      }

      for (let i = 0; i < popularAreas.length; i++) {
        const a = popularAreas[i];
        if (!a || a.img === undefined) continue;
        const validImg = validateMediaArray(a.img ? [a.img] : []);
        await supabase.from("properties").upsert(
          [
            {
              id: `site_area_${i}`,
              owner_name: "BashaKhuji System",
              title: sanitizeText(a.name, 80),
              description: "",
              category: "__SYSTEM_AREA__",
              property_type: "System",
              price: i,
              division: "Dhaka",
              district: "Dhaka",
              thana: "Dhaka",
              specific_area: "",
              lat: 23.6943,
              lng: 90.4357,
              beds: 1,
              baths: 1,
              sqft: 500,
              images: validImg,
              is_verified: true,
            },
          ],
          { onConflict: "id" }
        );
      }

      return NextResponse.json({ data: { heroSlides, popularAreas } });
    }

    if (action === "get_site_media") {
      const [{ data: banners }, { data: areas }] = await Promise.all([
        supabase
          .from("properties")
          .select("*")
          .eq("category", "__SYSTEM_BANNER__")
          .order("price", { ascending: true }),
        supabase
          .from("properties")
          .select("*")
          .eq("category", "__SYSTEM_AREA__")
          .order("price", { ascending: true }),
      ]);

      const heroSlides =
        banners && banners.length > 0
          ? banners.map((b: any, idx: number) => ({
              id: Number(b.description) || idx + 1,
              image: Array.isArray(b.images) && b.images[0] ? b.images[0] : "",
              subtitle: b.title || "",
            }))
          : null;

      const popularAreas =
        areas && areas.length > 0
          ? areas.map((a: any) => ({
              name: a.title || "",
              img: Array.isArray(a.images) && a.images[0] ? a.images[0] : "",
            }))
          : null;

      return NextResponse.json({
        data: heroSlides || popularAreas ? { heroSlides, popularAreas } : null,
      });
    }

    if (action === "save_profile") {
      const user_name = sanitizeText(payload?.user_name, 80);
      if (!user_name) return NextResponse.json({ data: null });

      const { user_name: _ignored, id: _idIgnored, created_at: _caIgnored, ...rest } = payload;
      if (rest.bio) rest.bio = sanitizeText(rest.bio, 500);
      if (rest.phone) rest.phone = sanitizeText(rest.phone, 30);
      if (rest.location) rest.location = sanitizeText(rest.location, 120);

      const { data: existing } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_name", user_name)
        .maybeSingle();

      const merged = { ...(existing || {}), user_name, ...rest };
      const { data, error } = await supabase
        .from("profiles")
        .upsert(merged, { onConflict: "user_name" })
        .select()
        .single();

      if (error) return NextResponse.json({ error: error.message }, { status: 500 });
      return NextResponse.json({ data });
    }

    if (action === "get_profile") {
      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_name", sanitizeText(payload?.userName, 80))
        .maybeSingle();
      return NextResponse.json({ data: data || null });
    }

    if (action === "get_all_profiles") {
      const [{ data: profiles }, { data: allPropUsers }] = await Promise.all([
        supabase.from("profiles").select("user_name, avatar_url, avatar_img").limit(100),
        supabase.from("properties").select("owner_name, title, category").limit(200),
      ]);

      const userMap = new Map<string, any>();
      const ignoredNames = new Set([
        "__SITE_MEDIA_CONFIG__",
        "BashaKhuji Support",
        "BashaKhuji System",
      ]);

      (profiles || []).forEach((p: any) => {
        if (p.user_name && !ignoredNames.has(p.user_name)) {
          userMap.set(p.user_name, p);
        }
      });

      const extraOwners: { owner_name: string }[] = [];

      (allPropUsers || []).forEach((row: any) => {
        const namesToAdd = [row.owner_name];
        if (row.category === "__SYSTEM_MSG__" && row.title) {
          namesToAdd.push(row.title);
        }
        namesToAdd.forEach((name: string) => {
          if (name && !ignoredNames.has(name)) {
            extraOwners.push({ owner_name: name });
            if (!userMap.has(name)) {
              userMap.set(name, { user_name: name });
            }
          }
        });
      });

      const cleanProfiles = Array.from(userMap.values());

      return NextResponse.json({
        profiles: cleanProfiles,
        owners: extraOwners,
        data: { profiles: cleanProfiles, owners: extraOwners },
      });
    }
    if (action === "update_property_status") {
      const propId = sanitizeText(String(payload?.id || ""), 100);
      const status = sanitizeText(String(payload?.status || "Available"), 30);
      if (!propId) return NextResponse.json({ error: "Invalid property ID" }, { status: 400 });

      await supabase.from("properties").upsert(
        [
          {
            id: `status_${propId}`,
            owner_name: propId,
            title: status,
            description: "status",
            category: "__SYSTEM_STATUS__",
            property_type: "System",
            price: 0,
            division: "Dhaka",
            district: "Dhaka",
            thana: "Dhaka",
            specific_area: "",
            lat: 23.6943,
            lng: 90.4357,
            beds: 1,
            baths: 1,
            sqft: 500,
            images: [],
            is_verified: true,
          },
        ],
        { onConflict: "id" }
      );

      return NextResponse.json({ data: { id: propId, status } });
    }

    if (action === "get_property_by_id") {
      const propId = sanitizeText(String(payload?.id || ""), 100);
      if (!propId) return NextResponse.json({ data: null });
      const [{ data }, { data: statusRow }] = await Promise.all([
        supabase
          .from("properties")
          .select("*")
          .eq("id", propId)
          .maybeSingle(),
        supabase
          .from("properties")
          .select("title")
          .eq("id", `status_${propId}`)
          .maybeSingle(),
      ]);
      return NextResponse.json({
        data: data ? { ...data, status: statusRow?.title || "Available" } : null,
      });
    }

    if (action === "get_properties" || action === "get_posts") {
      const {
        category,
        district,
        thana,
        propertyType,
        minRooms,
        maxBudget,
        search,
        page = 0,
        limit = 12,
      } = payload || {};

      let query = supabase
        .from("properties")
        .select(
          "id, owner_name, title, description, category, property_type, price, division, district, thana, specific_area, lat, lng, beds, baths, sqft, images, is_verified, created_at"
        )
        .not("category", "like", "__SYSTEM%")
        .order("created_at", { ascending: false })
        .range(page * limit, (page + 1) * limit - 1);

      if (category && category !== "All") query = query.eq("category", category);
      if (district && district !== "All Districts") query = query.eq("district", district);
      if (thana && thana !== "All Areas") query = query.eq("thana", thana);
      if (propertyType && propertyType !== "All Types")
        query = query.eq("property_type", propertyType);
      if (maxBudget && Number(maxBudget) < 100000)
        query = query.lte("price", Number(maxBudget));
      if (minRooms && minRooms !== "Any") {
        const num = parseInt(String(minRooms).replace("+", ""), 10);
        if (!isNaN(num)) query = query.gte("beds", num);
      }
      if (search && search.trim() !== "") {
        const q = sanitizeText(search, 100);
        query = query.or(
          `title.ilike.%${q}%,thana.ilike.%${q}%,district.ilike.%${q}%,owner_name.ilike.%${q}%,specific_area.ilike.%${q}%`
        );
      }

      const [{ data, error }, { data: statusRows }] = await Promise.all([
        query,
        supabase
          .from("properties")
          .select("owner_name, title")
          .eq("category", "__SYSTEM_STATUS__"),
      ]);

      if (error) return NextResponse.json({ data: [], error: error.message });

      const statusMap = new Map<string, string>();
      (statusRows || []).forEach((s: any) => {
        if (s.owner_name && s.title) {
          statusMap.set(String(s.owner_name), s.title);
        }
      });

      const fullImagesList = (data || []).map((item: any) => ({
        ...item,
        status: statusMap.get(String(item.id)) || "Available",
        images: Array.isArray(item.images) ? item.images.slice(0, 10) : [],
        totalImagesCount: Array.isArray(item.images) ? item.images.length : 0,
      }));

      return NextResponse.json({ data: fullImagesList });
    }

    if (action === "create_property" || action === "save_post") {
      const checkOwner = sanitizeText(payload?.owner_name, 80) || "Member";
      const { data: bannedCheck } = await supabase
        .from("properties")
        .select("id")
        .eq("id", `banned_${checkOwner}`)
        .maybeSingle();

      if (bannedCheck) {
        return NextResponse.json(
          { error: "Your account has been suspended by Admin." },
          { status: 403 }
        );
      }

      const fallbackImg = [
        "https://images.unsplash",
        "com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80",
      ].join(".");

      const rawImgs = Array.isArray(payload.images)
        ? payload.images
        : payload.image
        ? [payload.image]
        : [];

      const validatedImgs = validateMediaArray(rawImgs);
      const safeImages = validatedImgs.length > 0 ? validatedImgs : [fallbackImg];

      const cleanRow: Record<string, any> = {
        id: payload.id
          ? sanitizeText(String(payload.id), 100)
          : `prop_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        owner_name: checkOwner,
        title: sanitizeText(payload.title, 200) || "Property Listing",
        description: sanitizeText(payload.description, 2500),
        category: sanitizeText(payload.category, 60) || "Rent",
        property_type: sanitizeText(payload.property_type, 60) || "Flat",
        price: Number(String(payload.price || 0).replace(/,/g, "")) || 0,
        division: sanitizeText(payload.division, 60) || "Dhaka",
        district: sanitizeText(payload.district, 60) || "Dhaka",
        thana: sanitizeText(payload.thana || payload.location_name, 80) || "Shampur",
        specific_area: sanitizeText(payload.specific_area || payload.location_name, 120),
        lat: Number(payload.lat) || 23.6943,
        lng: Number(payload.lng) || 90.4357,
        beds: Number(payload.beds || payload.rooms) || 1,
        baths: Number(payload.baths) || 1,
        sqft: Number(payload.sqft) || 500,
        images: safeImages,
        is_verified: Boolean(payload.is_verified || payload.verified),
      };

      const { data, error } = await supabase
        .from("properties")
        .upsert([cleanRow])
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      await supabase
        .from("profiles")
        .upsert({ user_name: cleanRow.owner_name }, { onConflict: "user_name" });

      return NextResponse.json({ data: { ...data, status: "Available" } });
    }

    if (action === "update_post") {
      const postId = sanitizeText(String(payload?.id || ""), 100);
      const requester = sanitizeText(payload?.user_name || payload?.owner_name || "", 80);
      if (!postId) return NextResponse.json({ error: "Invalid ID" }, { status: 400 });

      const { data: existingPost } = await supabase
        .from("properties")
        .select("owner_name")
        .eq("id", postId)
        .maybeSingle();

      if (
        existingPost &&
        requester &&
        existingPost.owner_name !== requester &&
        requester.toLowerCase() !== "mdsaimoonislamofficial"
      ) {
        return NextResponse.json({ error: "Unauthorized post edit" }, { status: 403 });
      }

      const safePatch: Record<string, any> = {};
      if (payload?.patch?.title !== undefined) safePatch.title = sanitizeText(payload.patch.title, 200);
      if (payload?.patch?.description !== undefined) safePatch.description = sanitizeText(payload.patch.description, 2500);
      if (payload?.patch?.price !== undefined) safePatch.price = Number(payload.patch.price) || 0;
      if (payload?.patch?.is_verified !== undefined) safePatch.is_verified = Boolean(payload.patch.is_verified);
      if (payload?.patch?.category !== undefined) safePatch.category = sanitizeText(payload.patch.category, 60);

      const { data } = await supabase
        .from("properties")
        .update(safePatch)
        .eq("id", postId)
        .select()
        .single();
      return NextResponse.json({ data });
    }

    if (action === "delete_post") {
      const postId = sanitizeText(String(payload?.id || ""), 100);
      const requester = sanitizeText(payload?.user_name || payload?.owner_name || "", 80);
      if (!postId || postId.startsWith("site_") || postId.startsWith("banned_")) {
        return NextResponse.json({ error: "Protected item cannot be deleted" }, { status: 403 });
      }

      const { data: existingPost } = await supabase
        .from("properties")
        .select("owner_name")
        .eq("id", postId)
        .maybeSingle();

      if (
        existingPost &&
        requester &&
        existingPost.owner_name !== requester &&
        requester.toLowerCase() !== "mdsaimoonislamofficial"
      ) {
        return NextResponse.json({ error: "Unauthorized post delete" }, { status: 403 });
      }

      await supabase.from("properties").delete().eq("id", postId);
      await supabase.from("properties").delete().eq("id", `status_${postId}`);
      return NextResponse.json({ success: true });
    }

    if (action === "toggle_follow") {
      const targetUser = sanitizeText(payload?.targetUser, 80);
      const currentUser = sanitizeText(payload?.currentUser, 80);
      if (!targetUser || !currentUser || targetUser === currentUser) {
        return NextResponse.json({ error: "Invalid follow request" }, { status: 400 });
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("user_name", targetUser)
        .maybeSingle();
      let followers: string[] = profile?.followers || [];
      followers = followers.includes(currentUser)
        ? followers.filter((u) => u !== currentUser)
        : [...followers, currentUser];
      const { data } = await supabase
        .from("profiles")
        .upsert({ user_name: targetUser, followers }, { onConflict: "user_name" })
        .select()
        .single();
      return NextResponse.json({ data });
    }

    if (action === "get_comments") {
      const { data } = await supabase
        .from("property_comments")
        .select("*")
        .eq("property_id", sanitizeText(String(payload?.property_id || ""), 100))
        .order("created_at", { ascending: true });
      return NextResponse.json({ data: data || [] });
    }

    if (action === "add_comment") {
      const cleanComment = {
        property_id: sanitizeText(String(payload?.property_id || ""), 100),
        user_name: sanitizeText(payload?.user_name, 80) || "Member",
        comment: sanitizeText(payload?.comment || payload?.text, 1000),
      };
      if (!cleanComment.property_id || !cleanComment.comment) {
        return NextResponse.json({ error: "Empty comment" }, { status: 400 });
      }
      const { data, error } = await supabase
        .from("property_comments")
        .insert([cleanComment])
        .select()
        .single();
      if (error) throw error;
      return NextResponse.json({ data });
    }

    if (action === "get_messages") {
      const { userA, userB, user_name } = payload || {};
      const cleanU = sanitizeText(user_name, 80);
      const cleanA = sanitizeText(userA, 80);
      const cleanB = sanitizeText(userB, 80);

      const { data: rows } = await supabase
        .from("properties")
        .select("*")
        .eq("category", "__SYSTEM_MSG__")
        .limit(400);

      const parsed = (rows || [])
        .map((r: any) => {
          let meta: any = {};
          try {
            meta = JSON.parse(r.description || "{}");
          } catch {}
          const tsPart = Number(String(r.id || "").split("_")[1]) || 0;
          return {
            id: r.id,
            sender_name: r.owner_name,
            receiver_name: r.title,
            msg_type: meta.msg_type || "text",
            content: meta.content || "",
            is_read: r.is_verified === false,
            created_at: r.created_at || new Date(tsPart || Date.now()).toISOString(),
            _sortTs: tsPart,
          };
        })
        .filter((m: any) => {
          if (cleanU && !cleanA && !cleanB) {
            return m.sender_name === cleanU || m.receiver_name === cleanU;
          }
          return (
            (m.sender_name === cleanA && m.receiver_name === cleanB) ||
            (m.sender_name === cleanB && m.receiver_name === cleanA)
          );
        })
        .sort((a: any, b: any) => a._sortTs - b._sortTs);

      return NextResponse.json({ data: parsed });
    }

    if (action === "send_message") {
      const sender_name = sanitizeText(payload?.sender_name, 80);
      const receiver_name = sanitizeText(payload?.receiver_name, 80);
      const content = sanitizeText(payload?.content, 5_000_000);
      const msg_type = sanitizeText(payload?.msg_type, 30) || "text";

      if (!sender_name || !receiver_name || !content) {
        return NextResponse.json({ error: "Invalid message fields" }, { status: 400 });
      }

      const { data: bannedSender } = await supabase
        .from("properties")
        .select("id")
        .eq("id", `banned_${sender_name}`)
        .maybeSingle();

      if (bannedSender) {
        return NextResponse.json(
          { error: "Your account has been suspended by Admin." },
          { status: 403 }
        );
      }

      const msgId = `msg_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      const { data, error } = await supabase
        .from("properties")
        .insert([
          {
            id: msgId,
            owner_name: sender_name,
            title: receiver_name,
            description: JSON.stringify({ msg_type, content }),
            category: "__SYSTEM_MSG__",
            property_type: "Message",
            price: 0,
            division: "Dhaka",
            district: "Dhaka",
            thana: "Dhaka",
            specific_area: "",
            lat: 23.6943,
            lng: 90.4357,
            beds: 1,
            baths: 1,
            sqft: 500,
            images: [],
            is_verified: true,
          },
        ])
        .select()
        .single();

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }

      return NextResponse.json({
        data: {
          id: data.id,
          sender_name,
          receiver_name,
          msg_type,
          content,
          is_read: false,
          created_at: data.created_at || new Date().toISOString(),
        },
      });
    }

    if (action === "mark_messages_read") {
      const receiver_name = sanitizeText(payload?.receiver_name, 80);
      const sender_name = sanitizeText(payload?.sender_name, 80);
      if (receiver_name) {
        let q = supabase
          .from("properties")
          .update({ is_verified: false })
          .eq("category", "__SYSTEM_MSG__")
          .eq("title", receiver_name);
        if (sender_name) q = q.eq("owner_name", sender_name);
        await q;
      }
      return NextResponse.json({ success: true });
    }

    if (action === "delete_conversation") {
      const cleanA = sanitizeText(payload?.userA, 80);
      const cleanB = sanitizeText(payload?.userB, 80);
      if (cleanA && cleanB) {
        await supabase
          .from("properties")
          .delete()
          .eq("category", "__SYSTEM_MSG__")
          .or(
            `and(owner_name.eq."${cleanA}",title.eq."${cleanB}"),and(owner_name.eq."${cleanB}",title.eq."${cleanA}")`
          );
      }
      return NextResponse.json({ success: true });
    }

    if (action === "delete_message") {
      const msgId = sanitizeText(String(payload?.id || ""), 100);
      if (msgId) {
        await supabase.from("properties").delete().eq("id", msgId);
      }
      return NextResponse.json({ success: true });
    }

    if (action === "report_post") {
      const property_id = sanitizeText(String(payload?.property_id || ""), 100);
      const property_title = sanitizeText(payload?.property_title, 200);
      const owner_name = sanitizeText(payload?.owner_name, 80);
      const reported_by = sanitizeText(payload?.reported_by, 80) || "Member";
      const reason = sanitizeText(payload?.reason, 200) || "Spam / Fake Listing";

      const reportId = `report_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
      await supabase.from("properties").insert([
        {
          id: reportId,
          owner_name,
          title: property_title,
          description: JSON.stringify({
            property_id,
            reported_by,
            reason,
            createdAt: new Date().toLocaleString(),
          }),
          category: "__SYSTEM_REPORT__",
          property_type: "Report",
          price: 0,
          division: "Dhaka",
          district: "Dhaka",
          thana: "Dhaka",
          specific_area: "",
          lat: 23.6943,
          lng: 90.4357,
          beds: 1,
          baths: 1,
          sqft: 500,
          images: [],
          is_verified: true,
        },
      ]);

      await supabase.from("properties").insert([
        {
          id: `notif_admin_${Date.now()}`,
          owner_name: "mdsaimoonislamofficial",
          title: `Post Reported: ${property_title}`,
          description: JSON.stringify({
            type: "Spam",
            desc: `${reported_by} reported "${property_title}" by ${owner_name} (${reason})`,
            from_user: reported_by,
            createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          }),
          category: "__SYSTEM_NOTIF__",
          property_type: "System",
          price: 0,
          division: "Dhaka",
          district: "Dhaka",
          thana: "Dhaka",
          specific_area: "",
          lat: 23.6943,
          lng: 90.4357,
          beds: 1,
          baths: 1,
          sqft: 500,
          images: [],
          is_verified: true,
        },
      ]);

      return NextResponse.json({ ok: true });
    }

    if (action === "get_reports") {
      const { data } = await supabase
        .from("properties")
        .select("*")
        .eq("category", "__SYSTEM_REPORT__")
        .order("created_at", { ascending: false });

      const reports = (data || []).map((r: any) => {
        let meta: any = {};
        try {
          meta = JSON.parse(r.description || "{}");
        } catch {}
        return {
          id: r.id,
          property_id: meta.property_id || "",
          property_title: r.title || "Reported Post",
          owner_name: r.owner_name || "Unknown",
          reported_by: meta.reported_by || "Member",
          reason: meta.reason || "Spam",
          createdAt: meta.createdAt || "Recently",
        };
      });

      const { data: bannedRows } = await supabase
        .from("properties")
        .select("owner_name")
        .eq("category", "__SYSTEM_BANNED__");

      const bannedUsers = (bannedRows || []).map((b: any) => b.owner_name);
      return NextResponse.json({ reports, bannedUsers });
    }

    if (action === "admin_ban_user") {
      const targetUser = sanitizeText(payload?.user_name, 80);
      const adminBy = sanitizeText(payload?.admin_user || "mdsaimoonislamofficial", 80);
      if (adminBy.toLowerCase() !== "mdsaimoonislamofficial") {
        return NextResponse.json({ error: "Admin access only" }, { status: 403 });
      }
      if (targetUser && targetUser.toLowerCase() !== "mdsaimoonislamofficial") {
        await supabase.from("properties").upsert(
          [
            {
              id: `banned_${targetUser}`,
              owner_name: targetUser,
              title: "Banned User",
              description: "Blocked by Admin",
              category: "__SYSTEM_BANNED__",
              property_type: "System",
              price: 0,
              division: "Dhaka",
              district: "Dhaka",
              thana: "Dhaka",
              specific_area: "",
              lat: 23.6943,
              lng: 90.4357,
              beds: 1,
              baths: 1,
              sqft: 500,
              images: [],
              is_verified: true,
            },
          ],
          { onConflict: "id" }
        );
        await supabase
          .from("properties")
          .delete()
          .eq("owner_name", targetUser)
          .not("category", "like", "__SYSTEM%");
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "admin_unban_user") {
      const targetUser = sanitizeText(payload?.user_name, 80);
      const adminBy = sanitizeText(payload?.admin_user || "mdsaimoonislamofficial", 80);
      if (adminBy.toLowerCase() !== "mdsaimoonislamofficial") {
        return NextResponse.json({ error: "Admin access only" }, { status: 403 });
      }
      if (targetUser) {
        await supabase.from("properties").delete().eq("id", `banned_${targetUser}`);
      }
      return NextResponse.json({ ok: true });
    }

    if (action === "dismiss_report") {
      const reportId = sanitizeText(String(payload?.id || ""), 100);
      if (reportId) {
        await supabase.from("properties").delete().eq("id", reportId);
      }
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Server Error" }, { status: 500 });
  }
}
