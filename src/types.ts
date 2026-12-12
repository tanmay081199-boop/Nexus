export type AILevel = 'narrow' | 'general' | 'super';

export interface Tab {
  id: string;
  title: string;
  url: string;
  favicon?: string;
  isLoading: boolean;
  content?: string;
  type: 'web' | 'ai' | 'home' | 'history' | 'bookmarks' | 'settings';
}

export interface Bookmark {
  id: string;
  url: string;
  title: string;
  createdAt: number;
}

export interface BrowserState {
  tabs: Tab[];
  activeTabId: string;
  history: string[];
  bookmarks?: Bookmark[];
}
