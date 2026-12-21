export interface PropertyPost {
  id: string;
  title: string;
  category: "Rent" | "Mess / Sublet" | "Buy & Sell" | "House Find";
  price: string;
  period: string;
  locationName: string;
  lat: number;
  lng: number;
  image: string;
  rooms: number;
  baths: number;
  sqft: number;
  verified: boolean;
  ownerName: string;
  ownerPhone: string;
  likes: number;
  comments: number;
  shares: number;
  reports: number;
  isNew?: boolean;
  status?: "Available" | "Sold" | "Rented";
  privacy?: "Public" | "Followers" | "Only Me";
}

export const INITIAL_POSTS: PropertyPost[] = [];

// High-Scale Facebook-Style Organic Reach Engine (Built for 100,000+ Live Posts)
export function getOrganicFeed(
  posts: PropertyPost[],
  userSelectedCategories: string[],
  likedCategories: Record<string, number>,
  currentUserName = "",
  followedOwners: string[] = []
): PropertyPost[] {
  const interestSet = new Set(userSelectedCategories);
  const followSet = new Set(followedOwners);
  const total = posts.length;

  const scored = new Array<{ post: PropertyPost; score: number }>();

  for (let i = 0; i < total; i++) {
    const post = posts[i];
    if (post.reports >= 5) continue;

    const priv = post.privacy || "Public";
    if (priv === "Only Me" && post.ownerName !== currentUserName) continue;
    if (
      priv === "Followers" &&
      post.ownerName !== currentUserName &&
      !followSet.has(post.ownerName)
    ) {
      continue;
    }

    // 1. Freshness Decay Curve (Ensures brand-new posts reach real users immediately)
    const recencyScore = Math.max(0, 100 - i * 0.5) + (post.isNew ? 35 : 0);

    // 2. Category Intent Match (Matches user's chosen categories: Rent, Mess, Buy & Sell, House Find)
    const intentScore = interestSet.has(post.category) ? 65 : 15;

    // 3. Behavioral Signal (Boosts categories the user actively likes/engages with)
    const behaviorScore = (likedCategories[post.category] || 0) * 22;

    // 4. Social Graph Signal (Prioritizes followed owners & own posts)
    const socialScore =
      post.ownerName === currentUserName ? 30 : followSet.has(post.ownerName) ? 55 : 0;

    // 5. Viral Organic Engagement Score (Likes, Comments & Shares multiply organic reach fairly)
    const engagementScore =
      Math.log1p(post.likes) * 18 +
      Math.log1p(post.comments) * 28 +
      Math.log1p(post.shares) * 35;

    // 6. NID Trust Bonus
    const trustScore = post.verified ? 20 : 0;

    scored.push({
      post,
      score:
        recencyScore +
        intentScore +
        behaviorScore +
        socialScore +
        engagementScore +
        trustScore,
    });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map((item) => item.post);
}
