import { createClient } from "@supabase/supabase-js";
import { PropertyPost } from "./FeedEngine";

const PROJECT_REF = "yscunjnlrkhloayeitjc";
const supabaseUrl = `https://${PROJECT_REF}.supabase.co`;
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlzY3Vuam5scmtobG9heWVpdGpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTcyODY2OTQsImV4cCI6MjExMjg2MjY5NH0.r57C72_P-iK7fLY1ihF-8RxmqUtlyDTG9PAf43zROMY";
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function callServerDb(action: string, payload?: any) {
  try {
    const res = await fetch("/api/db", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, payload }),
    });
    return await res.json();
  } catch {
    return {};
  }
}

export async function fetchServerlessPosts(): Promise<PropertyPost[]> {
  const { data } = await callServerDb("get_posts");
  if (!data || !Array.isArray(data)) return [];

  return data.map((row: any) => ({
    id: String(row.id),
    title: row.title,
    category: row.category,
    price: row.price,
    period: row.period,
    locationName: row.location_name,
    lat: Number(row.lat) || 23.6946,
    lng: Number(row.lng) || 90.4322,
    image: row.image || "https://unsplash.com",
    rooms: Number(row.rooms) || 1,
    baths: Number(row.baths) || 1,
    sqft: Number(row.sqft) || 850,
    verified: Boolean(row.verified),
    ownerName: row.owner_name,
    ownerPhone: row.owner_phone || "01700-000000",
    likes: Number(row.likes) || 1,
    comments: Number(row.comments) || 0,
    shares: Number(row.shares) || 0,
    reports: Number(row.reports) || 0,
    isNew: true,
    status: row.status || "Available",
    privacy: row.privacy || "Public",
  }));
}

export async function savePostToSupabase(post: PropertyPost): Promise<PropertyPost> {
  const safeImage =
    post.image && post.image.length < 180000 ? post.image : "https://unsplash.com";

  const payload = {
    id: post.id,
    title: post.title,
    category: post.category,
    price: post.price,
    period: post.period,
    location_name: post.locationName,
    lat: post.lat,
    lng: post.lng,
    image: safeImage,
    rooms: post.rooms,
    baths: post.baths,
    sqft: post.sqft,
    verified: post.verified,
    owner_name: post.ownerName,
    owner_phone: post.ownerPhone,
    likes: 1,
    comments: 0,
    shares: 0,
    reports: 0,
    status: "Available",
    privacy: "Public",
  };

  await callServerDb("save_post", payload);
  await saveUserProfileMedia(post.ownerName, {});
  return { ...post, image: safeImage };
}

export async function updatePostFieldInSupabase(id: string, patch: Record<string, any>) {
  await callServerDb("update_post", { id, patch });
}

export async function deletePostFromSupabase(id: string) {
  await callServerDb("delete_post", { id });
}

export async function fetchUserProfileMedia(userName: string) {
  const { data } = await callServerDb("get_profile", { userName });
  return data || null;
}

export async function saveUserProfileMedia(userName: string, patch: Record<string, any>) {
  if (!userName) return;
  await callServerDb("save_profile", { user_name: userName, ...patch });
}

export async function fetchAllRegisteredProfiles(): Promise<
  { user_name: string; avatar_img?: string }[]
> {
  const { profiles, owners } = await callServerDb("get_all_profiles");
  const map = new Map<string, { user_name: string; avatar_img?: string }>();
  (profiles || []).forEach((u: any) => {
    if (u.user_name) map.set(u.user_name, u);
  });
  (owners || []).forEach((p: any) => {
    if (p.owner_name && !map.has(p.owner_name)) {
      map.set(p.owner_name, { user_name: p.owner_name });
    }
  });
  return Array.from(map.values());
}

export async function fetchConversationMessages(userA: string, userB: string) {
  const { data } = await callServerDb("get_messages", { userA, userB });
  return data || [];
}

export async function sendMessageToSupabase(msg: {
  sender_name: string;
  receiver_name: string;
  property_title?: string;
  msg_type: string;
  content: string;
}) {
  const { data } = await callServerDb("send_message", msg);
  return data;
}
