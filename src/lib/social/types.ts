export type DataStatus =
  | "ok"
  | "unavailable"
  | "not_public"
  | "requires_connection"
  | "error";

export type StatValue = {
  key: string;
  label: string;
  value: string | number | null;
  status: DataStatus;
  note?: string;
};

export type ActivityItem = {
  id: string;
  title: string;
  detail?: string;
  href?: string;
  at?: string;
};

export type ProfileData = {
  platform: string;
  displayName: string | null;
  handle: string;
  url: string;
  avatarUrl?: string | null;
  createdAt?: string | null;
  bio?: string | null;
};

export type StatsData = {
  platform: string;
  status: DataStatus;
  message: string;
  source: string;
  fetchedAt: string | null;
  ttlSeconds: number;
  stats: StatValue[];
};

export type ProviderResult = {
  profile: ProfileData;
  stats: StatsData;
  activity: ActivityItem[];
};

export interface SocialStatsProvider {
  platform: string;
  getProfile(): Promise<ProfileData>;
  getStats(): Promise<StatsData>;
  getActivity?(): Promise<ActivityItem[]>;
}
