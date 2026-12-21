export interface BangladeshLocation {
  name: string;
  district: string;
  lat: number;
  lng: number;
}

export const BD_LOCATIONS: BangladeshLocation[] = [
  { name: "Shampur, Dhaka", district: "Dhaka", lat: 23.6946, lng: 90.4322 },
  { name: "Jatrabari, Dhaka", district: "Dhaka", lat: 23.7106, lng: 90.4349 },
  { name: "Dhanmondi, Dhaka", district: "Dhaka", lat: 23.7461, lng: 90.3742 },
  { name: "Mirpur 10, Dhaka", district: "Dhaka", lat: 23.8069, lng: 90.3687 },
  { name: "Uttara Sector 7, Dhaka", district: "Dhaka", lat: 23.8682, lng: 90.3991 },
  { name: "Bashundhara R/A, Dhaka", district: "Dhaka", lat: 23.8191, lng: 90.4526 },
  { name: "Mohammadpur, Dhaka", district: "Dhaka", lat: 23.7662, lng: 90.3589 },
  { name: "Agrabad, Chattogram", district: "Chattogram", lat: 22.3239, lng: 91.8123 },
  { name: "Zindabazar, Sylhet", district: "Sylhet", lat: 24.8949, lng: 91.8687 },
  { name: "Shaheb Bazar, Rajshahi", district: "Rajshahi", lat: 24.3636, lng: 88.6241 },
  { name: "Sonadanga, Khulna", district: "Khulna", lat: 22.8152, lng: 89.5463 },
  { name: "Sadar Road, Barishal", district: "Barishal", lat: 22.7010, lng: 90.3535 },
  { name: "Jahaj Company More, Rangpur", district: "Rangpur", lat: 25.7439, lng: 89.2752 },
  { name: "Ganginarpar, Mymensingh", district: "Mymensingh", lat: 24.7471, lng: 90.4203 },
];

export function calculateDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return Number((R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1));
}
