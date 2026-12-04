export type PlaceCategory =
  | "temple"
  | "activity"
  | "bar"
  | "cafe"
  | "restaurant"
  | "local_market"
  | "mall"
  | "museum"
  | "rental";
export type ApprovalStatus = "pending" | "approved" | "rejected";

export interface Temple {
  id: string;
  name: string;
  slug: string;
  category?: PlaceCategory;
  short_description: string;
  history: string;
  latitude: number;
  longitude: number;
  opening_hours: string;
  ticket_info: string;
  tips: string | null;
  cover_image_url: string;
  created_by?: string | null;
  submitted_by_email?: string | null;
  approval_status?: ApprovalStatus;
  created_at?: string;
}

export interface TempleImage {
  id: string;
  temple_id: string;
  image_url: string;
  caption: string | null;
  sort_order: number;
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  author_name: string | null;
  text: string;
  created_at: string;
}

export interface Post {
  id: string;
  temple_id: string;
  user_id: string;
  author_name: string | null;
  title: string;
  content: string;
  photo_urls: string[];
  status: "published" | "hidden";
  created_at: string;
  likes_count?: number;
  liked_by_me?: boolean;
  comments?: Comment[];
}

export type TravelMode = "driving" | "cycling" | "walking";

export interface RouteResult {
  coordinates: [number, number][]; // [lat, lng]
  distanceMeters: number;
  durationSeconds: number;
  mode: TravelMode;
  provider: string;
}
