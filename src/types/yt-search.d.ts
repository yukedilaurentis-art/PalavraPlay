declare module 'yt-search' {
  export interface YtVideoAuthor {
    name: string;
    url?: string;
  }

  export interface YtVideoResult {
    videoId: string;
    url?: string;
    title: string;
    description?: string;
    image?: string;
    thumbnail?: string;
    seconds?: number;
    timestamp?: string;
    duration?: { seconds: number; timestamp: string };
    views?: number;
    ago?: string;
    author?: YtVideoAuthor;
  }

  export interface YtSearchResult {
    videos: YtVideoResult[];
  }

  export default function ytSearch(query: string): Promise<YtSearchResult>;
}
