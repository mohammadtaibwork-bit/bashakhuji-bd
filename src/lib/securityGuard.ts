// ফ্রন্টএন্ড ইনপুট স্যানিটাইজেশন ও সিকিউরিটি গার্ড
export function cleanUserInput(text: string, maxLength = 500): string {
  if (!text || typeof text !== "string") return "";
  return text
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<[^>]*>?/gm, "")
    .replace(/javascript:/gi, "")
    .trim()
    .slice(0, maxLength);
}

export function isValidPhoneBD(phone: string): boolean {
  const cleaned = phone.replace(/[\s-]/g, "");
  return /^(?:\+88|88)?01[3-9]\d{8}$/.test(cleaned);
}

export function isSafeMediaFile(file: File, maxSizeMB = 5): { valid: boolean; error?: string } {
  const allowedTypes = ["image/jpeg", "image/png", "image/webp", "video/mp4"];
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: "শুধুমাত্র JPG, PNG, WebP ছবি বা MP4 ভিডিও আপলোড করা যাবে।" };
  }
  if (file.size > maxSizeMB * 1024 * 1024) {
    return { valid: false, error: `ফাইলের সাইজ সর্বোচ্চ ${maxSizeMB}MB হতে পারবে।` };
  }
  return { valid: true };
}
