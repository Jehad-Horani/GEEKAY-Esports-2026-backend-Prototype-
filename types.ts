
export interface PlayerAchievement {
  year: string;
  title?: string;
  tournament?: string;
  placement?: string;
  mvpType?: string;
}

export interface PlayerTimelineEvent {
  year: string;
  event: string;
}

export interface Player {
  id: string;
  name: string;
  nickname: string;
  role: string;
  photo: string;
  bio: string;
  age?: string;
  birth_date?: string;
  country?: string;
  nationality?: string;
  joined_date?: string;
  stats: {
    kd: number;
    mvps: number;
    tournaments: number;
    matches?: number;
    winRate: string;
  };
  achievements?: PlayerAchievement[];
  timeline?: PlayerTimelineEvent[];
  media?: any[];
  rating_performance?: number | string;
  rating_consistency?: number | string;
  rating_community?: number | string;
  rating_overall?: number | string;
  championship_wins?: number | string;
  major_titles?: number | string;
  int_placements?: number | string;
  trophy_count?: number | string;
  prize_money?: string;
  prizeMoney?: string;
  socials: {
    twitter?: string;
    twitch?: string;
    instagram?: string;
    youtube?: string;
    tiktok?: string;
    facebook?: string;
    telegram?: string;
    kick?: string;
    soop?: string;
  };
}

export interface Trophy {
  id: string;
  title: string;
  year: string;
  rank: string;
}

export interface Team {
  id: string;
  name: string;
  game: string;
  region?: string;
  league?: string;
  isContentCreators?: boolean;
  logo: string;
  banner: string;
  tagline?: string;
  achievements: any[];
  trophies?: Trophy[];
  media?: any[];
  players: Player[];
  prize_money?: string;
  prizeMoney?: string;
  win_rate?: string;
  winRate?: string;
  global_rank?: string;
  globalRank?: string;
  championships?: number | string;
  season_record?: string;
  seasonRecord?: string;
  stats?: {
    prizeMoney?: string;
    prize_money?: string;
    winRate?: string;
    rank?: string;
    championships?: number | string;
    globalEvents?: number | string;
    seasonRecord?: string;
  };
  bio?: string;
}


export interface Creator {
  id: string;
  name: string;
  alias?: string;
  nickname: string;
  photo: string;
  published?: number;
  display_order?: number;
  total_reach?: string;
  followers?: string;
  socials?: any;
  platforms: {
    type: 'youtube' | 'twitch' | 'tiktok' | 'twitter' | 'instagram' | 'facebook' | 'telegram' | 'kick' | 'soop' | string;
    url: string;
    handle: string;
  }[];
  metrics: {
    followers: string;
    totalReach: string;
  };
  focus: string; // Streaming / Gameplay / Commentary / Entertainment
}

export interface BRPlacement {
  id?: string;
  placement: number | string; // e.g. 1 or "1st"
  participant: string; // Team or Player Name
  points?: number | string; // e.g. 45 or 12
  kills?: number | string; // e.g. 8
  prize?: string; // e.g. "$10,000" or "€5,000"
  is_geekay?: boolean; // Highlight Geekay Esports squad
}

export interface BRRound {
  id: string;
  name?: string; // e.g. "Match 1 - Erangel" or "Round 2"
  round_number?: number | string;
  date?: string;
  time?: string;
  timezone?: string;
  map?: string; // e.g. "Erangel", "Miramar", "Storm Point"
  status?: 'upcoming' | 'live' | 'completed';
  stream_link?: string;
  placements?: BRPlacement[];
}

export interface BRStage {
  id: string;
  name: string; // e.g. "Group Stage – Day 1", "Upper Bracket Semifinal", "Grand Finals"
  status?: 'upcoming' | 'live' | 'completed';
  order?: number;
  date?: string; // Day / Date (YYYY-MM-DD)
  time?: string; // Starting time (HH:mm)
  timezone?: string; // Admin entry timezone
  link?: string; // Broadcast / Tournament link
  stream_link?: string; // Alias for link
  geekay_place?: string; // Geekay's placement when completed (e.g. "1st", "3rd", "Top 8")
  geekay_points?: number | string; // Geekay's points when completed
  // Legacy optional fields kept for backward compatibility
  prize_money?: string;
  standings?: BRPlacement[];
  rounds?: BRRound[];
}

export interface Event {
  id: string;
  title: string;
  game: string;
  date: string;
  time?: string;
  type?: 'MATCH' | 'TOURNAMENT';
  event_type?: 'regular' | 'battle_royale';
  location: string;
  prizePool: string;
  prize_pool?: string;
  status: 'LIVE' | 'UPCOMING' | 'FINISHED';
  image: string;
  banner?: string;
  stages?: BRStage[] | string;
  description?: string;
  organizer?: string;
  region?: string;
  start_date?: string;
  end_date?: string;
}

export interface Job {
  id: string;
  slug: string;
  title: string;
  department: string;
  location: string;
  type: 'On-site' | 'Remote' | 'Hybrid';
  summary: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave?: string[];
  benefits: string[];
  email?: string;
}

export interface NewsItem {
  id: string;
  slug: string;
  title: string;
  category: string;
  date: string;
  readTime?: string;
  read_time?: string;
  author?: string;
  excerpt: string;
  image: string;
  content?: string;
  tags?: string[] | string;
  featured?: boolean | number;
  breaking_news?: boolean | number;
  published?: boolean | number;
  status?: string;
  related_team?: string;
  related_game?: string;
}

export interface Product {
  id: string;
  name: string;
  price?: string;
  prices?: {
    USD: string;
    AED?: string;
    SAR?: string;
  };
  link: string;
  image: string;
  category?: string;
  description?: string;
}
