/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  ArrowLeft, 
  ArrowRight, 
  RotateCw, 
  Home, 
  Plus, 
  X, 
  Shield, 
  Globe, 
  History, 
  Star, 
  Settings, 
  MoreVertical,
  Zap,
  LayoutGrid,
  ExternalLink,
  Lock,
  Trash2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';
import { cn } from './lib/utils';
import { Tab, Bookmark } from './types';
import { BookmarkPopover } from './components/BookmarkPopover';
import { BookmarksPage } from './components/BookmarksPage';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const INITIAL_TABS: Tab[] = [
  {
    id: 'home-1',
    title: 'New Tab',
    url: 'nexus://home',
    isLoading: false,
    type: 'home'
  }
];

const NexusLogo = ({ size = 24, className = "" }: { size?: number, className?: string }) => (
  <div className={cn("relative flex items-center justify-center group", className)} style={{ width: size, height: size }}>
    <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl shadow-lg shadow-blue-500/20 transform group-hover:rotate-12 transition-transform duration-500" />
    <svg 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="white" 
      strokeWidth="2.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className="relative z-10"
      style={{ width: size * 0.5, height: size * 0.5 }}
    >
      <path d="M4 4v16M4 4l16 16M20 4v16" />
    </svg>
    <div className="absolute -inset-1 bg-blue-400/20 rounded-2xl blur opacity-0 group-hover:opacity-100 transition-opacity" />
  </div>
);

const CATEGORIES = [
  {
    name: 'Search Engines',
    sites: [
      { name: 'Google', icon: 'G', color: 'bg-red-50', text: 'text-red-600', url: 'google.com' },
      { name: 'Bing', icon: 'B', color: 'bg-blue-50', text: 'text-blue-600', url: 'bing.com' },
      { name: 'DuckDuckGo', icon: 'D', color: 'bg-orange-50', text: 'text-orange-600', url: 'duckduckgo.com' },
      { name: 'Baidu', icon: '度', color: 'bg-blue-100', text: 'text-blue-700', url: 'baidu.com' },
    ]
  },
  {
    name: 'Social & Community',
    sites: [
      { name: 'Twitter', icon: 'X', color: 'bg-slate-900', text: 'text-white', url: 'twitter.com' },
      { name: 'Reddit', icon: 'R', color: 'bg-orange-100', text: 'text-orange-600', url: 'reddit.com' },
      { name: 'GitHub', icon: 'GH', color: 'bg-slate-100', text: 'text-slate-900', url: 'github.com' },
      { name: 'Discord', icon: 'D', color: 'bg-indigo-50', text: 'text-indigo-600', url: 'discord.com' },
    ]
  },
  {
    name: 'Apps & Productivity',
    sites: [
      { name: 'Notion', icon: 'N', color: 'bg-slate-50', text: 'text-slate-800', url: 'notion.so' },
      { name: 'Figma', icon: 'F', color: 'bg-purple-50', text: 'text-purple-600', url: 'figma.com' },
      { name: 'Slack', icon: 'S', color: 'bg-white', text: 'text-slate-900', url: 'slack.com' },
      { name: 'Canva', icon: 'C', color: 'bg-blue-50', text: 'text-blue-500', url: 'canva.com' },
    ]
  },
  {
    name: 'Media & Entertainment',
    sites: [
      { name: 'YouTube', icon: 'Y', color: 'bg-red-50', text: 'text-red-600', url: 'youtube.com' },
      { name: 'Netflix', icon: 'N', color: 'bg-red-100', text: 'text-red-700', url: 'netflix.com' },
      { name: 'Spotify', icon: 'S', color: 'bg-emerald-50', text: 'text-emerald-600', url: 'spotify.com' },
      { name: 'Twitch', icon: 'T', color: 'bg-purple-100', text: 'text-purple-700', url: 'twitch.tv' },
    ]
  },
  {
    name: 'Operating Systems',
    sites: [
      { name: 'Windows', icon: 'W', color: 'bg-blue-50', text: 'text-blue-600', url: 'microsoft.com/windows' },
      { name: 'macOS', icon: 'M', color: 'bg-slate-100', text: 'text-slate-900', url: 'apple.com/macos' },
      { name: 'Ubuntu', icon: 'U', color: 'bg-orange-50', text: 'text-orange-600', url: 'ubuntu.com' },
      { name: 'Android', icon: 'A', color: 'bg-emerald-50', text: 'text-emerald-600', url: 'android.com' },
    ]
  },
  {
    name: 'Cyber Security',
    sites: [
      { name: 'Kali Linux', icon: 'K', color: 'bg-blue-900', text: 'text-white', url: 'kali.org' },
      { name: 'OWASP', icon: 'O', color: 'bg-slate-800', text: 'text-white', url: 'owasp.org' },
      { name: 'Have I Been Pwned', icon: 'P', color: 'bg-slate-100', text: 'text-slate-900', url: 'haveibeenpwned.com' },
      { name: 'VirusTotal', icon: 'V', color: 'bg-blue-50', text: 'text-blue-700', url: 'virustotal.com' },
    ]
  },
  {
    name: 'Nexus Features',
    sites: [
      { name: 'AI Engine', icon: 'A', color: 'bg-blue-600', text: 'text-white', url: 'search://nexus ai engine features' },
      { name: 'OS Styles', icon: 'S', color: 'bg-slate-900', text: 'text-white', url: 'search://how to switch os styles in nexus' },
      { name: 'Security', icon: 'S', color: 'bg-emerald-500', text: 'text-white', url: 'search://nexus security features' },
      { name: 'All Features', icon: 'F', color: 'bg-amber-500', text: 'text-white', url: 'search://all nexus web features' },
    ]
  },
  {
    name: 'Gadgets & Hardware',
    sites: [
      { name: 'Apple', icon: '', color: 'bg-slate-100', text: 'text-slate-900', url: 'apple.com' },
      { name: 'Samsung', icon: 'S', color: 'bg-blue-50', text: 'text-blue-900', url: 'samsung.com' },
      { name: 'Tesla', icon: 'T', color: 'bg-red-50', text: 'text-red-600', url: 'tesla.com' },
      { name: 'DJI', icon: 'D', color: 'bg-slate-800', text: 'text-white', url: 'dji.com' },
    ]
  },
  {
    name: 'Government & Policy',
    sites: [
      { name: 'USA.gov', icon: 'U', color: 'bg-blue-900', text: 'text-white', url: 'usa.gov' },
      { name: 'Gov.uk', icon: 'G', color: 'bg-slate-800', text: 'text-white', url: 'gov.uk' },
      { name: 'EU Portal', icon: 'E', color: 'bg-blue-700', text: 'text-white', url: 'europa.eu' },
      { name: 'UN News', icon: 'U', color: 'bg-blue-50', text: 'text-blue-600', url: 'news.un.org' },
    ]
  }
];

type OSStyle = 'nexus' | 'macos' | 'windows' | 'linux';
type ViewportMode = 'desktop' | 'tablet' | 'mobile';
type AILevel = 'narrow' | 'general' | 'super';

const BLOCKED_KEYWORDS = ['porn', 'xvideos', 'pornhub', 'xnxx', 'adult', 'sex', 'naked', 'nude', 'xxx'];

const isAdultContent = (text: string) => {
  const lowerText = text.toLowerCase();
  return BLOCKED_KEYWORDS.some(keyword => lowerText.includes(keyword));
};

const normalizeBookmarkUrl = (rawUrl: string): string => {
  const trimmed = rawUrl.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('nexus://') || trimmed.startsWith('search://') || trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    return trimmed;
  }
  if (!trimmed.includes('.')) {
    return `search://${trimmed}`;
  }
  return `https://${trimmed}`;
};

const deriveBookmarkTitle = (url: string, fallbackTitle?: string): string => {
  const cleanFallback = fallbackTitle?.trim();
  if (cleanFallback && cleanFallback !== 'Loading...' && cleanFallback !== 'New Tab') {
    return cleanFallback;
  }
  if (url.startsWith('search://')) {
    const query = url.replace('search://', '').trim();
    return query ? query.charAt(0).toUpperCase() + query.slice(1) : 'AI Search';
  }
  try {
    const parsed = new URL(url.startsWith('http') ? url : `https://${url}`);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
};

const loadSavedBookmarks = (): Bookmark[] => {
  try {
    const saved = localStorage.getItem('nexus_bookmarks');
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    const now = Date.now();
    return parsed
      .map((item, idx): Bookmark | null => {
        if (typeof item === 'string' && item.trim()) {
          const url = normalizeBookmarkUrl(item);
          return {
            id: `bm-legacy-${idx}-${now}`,
            url,
            title: deriveBookmarkTitle(url),
            createdAt: now - idx * 1000,
          };
        }
        if (item && typeof item === 'object' && typeof item.url === 'string' && item.url.trim()) {
          return {
            id: typeof item.id === 'string' ? item.id : `bm-${idx}-${now}`,
            url: item.url,
            title: typeof item.title === 'string' && item.title.trim() ? item.title : deriveBookmarkTitle(item.url),
            createdAt: typeof item.createdAt === 'number' ? item.createdAt : now,
          };
        }
        return null;
      })
      .filter((b): b is Bookmark => b !== null);
  } catch {
    return [];
  }
};

export default function App() {
  const [osStyle, setOsStyle] = useState<OSStyle>(() => {
    const saved = localStorage.getItem('nexus_os_style');
    return (saved as OSStyle) || 'nexus';
  });
  const [viewportMode, setViewportMode] = useState<ViewportMode>(() => {
    const saved = localStorage.getItem('nexus_viewport_mode');
    return (saved as ViewportMode) || 'desktop';
  });
  const [aiLevel, setAiLevel] = useState<AILevel>(() => {
    const saved = localStorage.getItem('nexus_ai_level');
    return (saved as AILevel) || 'general';
  });
  const [tabs, setTabs] = useState<Tab[]>(() => {
    const saved = localStorage.getItem('nexus_tabs');
    return saved ? JSON.parse(saved) : INITIAL_TABS;
  });
  const [activeTabId, setActiveTabId] = useState<string>(() => {
    const saved = localStorage.getItem('nexus_active_tab_id');
    return saved || INITIAL_TABS[0].id;
  });
  const [urlInput, setUrlInput] = useState('');
  const [isAddressBarFocused, setIsAddressBarFocused] = useState(false);
  const [history, setHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('nexus_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(loadSavedBookmarks);
  const [bookmarkPopoverState, setBookmarkPopoverState] = useState<{ bookmarkId: string; isNew: boolean } | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [performanceMode, setPerformanceMode] = useState(() => {
    const saved = localStorage.getItem('nexus_performance_mode');
    return saved === 'true';
  });
  
  const activeTab = tabs.find(t => t.id === activeTabId) || tabs[0];
  const isCurrentPageBookmarkable =
    !activeTab.url.startsWith('nexus://') &&
    activeTab.url.trim().length > 0 &&
    activeTab.title !== 'Content Blocked' &&
    !isAdultContent(activeTab.url);
  const currentBookmark = bookmarks.find(b => b.url === activeTab.url) || null;
  const popoverBookmark = bookmarkPopoverState
    ? bookmarks.find(b => b.id === bookmarkPopoverState.bookmarkId) || null
    : null;

  useEffect(() => {
    setUrlInput(activeTab.url === 'nexus://home' ? '' : activeTab.url);
    setBookmarkPopoverState(null);
  }, [activeTabId, activeTab.url]);

  // Persistence Effects
  useEffect(() => {
    localStorage.setItem('nexus_tabs', JSON.stringify(tabs));
  }, [tabs]);

  useEffect(() => {
    localStorage.setItem('nexus_active_tab_id', activeTabId);
  }, [activeTabId]);

  useEffect(() => {
    localStorage.setItem('nexus_history', JSON.stringify(history));
  }, [history]);

  useEffect(() => {
    localStorage.setItem('nexus_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  useEffect(() => {
    localStorage.setItem('nexus_os_style', osStyle);
  }, [osStyle]);

  useEffect(() => {
    localStorage.setItem('nexus_viewport_mode', viewportMode);
  }, [viewportMode]);

  useEffect(() => {
    localStorage.setItem('nexus_ai_level', aiLevel);
  }, [aiLevel]);

  useEffect(() => {
    localStorage.setItem('nexus_performance_mode', performanceMode.toString());
  }, [performanceMode]);

  const createNewTab = () => {
    const newId = Math.random().toString(36).substring(7);
    const newTab: Tab = {
      id: newId,
      title: 'New Tab',
      url: 'nexus://home',
      isLoading: false,
      type: 'home'
    };
    setTabs([...tabs, newTab]);
    setActiveTabId(newId);
  };

  const closeTab = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (tabs.length === 1) return;
    
    const newTabs = tabs.filter(t => t.id !== id);
    setTabs(newTabs);
    if (activeTabId === id) {
      setActiveTabId(newTabs[newTabs.length - 1].id);
    }
  };

  const clearAllData = () => {
    localStorage.clear();
    setTabs(INITIAL_TABS);
    setActiveTabId(INITIAL_TABS[0].id);
    setHistory([]);
    setBookmarks([]);
    setBookmarkPopoverState(null);
    setOsStyle('nexus');
    setViewportMode('desktop');
    setAiLevel('general');
    setPerformanceMode(false);
    alert('All browsing data, history, and settings have been cleared.');
  };

  const addBookmark = (rawUrl: string, customTitle?: string): { ok: boolean; error?: string; bookmark?: Bookmark } => {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      return { ok: false, error: 'Please enter a URL or search query.' };
    }
    if (trimmed.startsWith('nexus://')) {
      return { ok: false, error: 'Internal Nexus pages cannot be bookmarked.' };
    }

    const normalizedUrl = normalizeBookmarkUrl(trimmed);
    if (isAdultContent(normalizedUrl) || (customTitle && isAdultContent(customTitle))) {
      return { ok: false, error: 'Blocked by SafeSearch: adult content cannot be bookmarked.' };
    }

    const existing = bookmarks.find(b => b.url === normalizedUrl);
    if (existing) {
      const updatedTitle = customTitle?.trim() || existing.title;
      if (updatedTitle !== existing.title) {
        setBookmarks(prev => prev.map(b => b.id === existing.id ? { ...b, title: updatedTitle } : b));
      }
      return { ok: true, bookmark: { ...existing, title: updatedTitle } };
    }

    const newBookmark: Bookmark = {
      id: typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `bm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      url: normalizedUrl,
      title: deriveBookmarkTitle(normalizedUrl, customTitle),
      createdAt: Date.now(),
    };
    setBookmarks(prev => [newBookmark, ...prev]);
    return { ok: true, bookmark: newBookmark };
  };

  const updateBookmarkTitle = (id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed || isAdultContent(trimmed)) return;
    setBookmarks(prev => prev.map(b => b.id === id ? { ...b, title: trimmed } : b));
  };

  const deleteBookmark = (id: string) => {
    setBookmarks(prev => prev.filter(b => b.id !== id));
    setBookmarkPopoverState(prev => (prev?.bookmarkId === id ? null : prev));
  };

  const clearAllBookmarks = () => {
    setBookmarks([]);
    setBookmarkPopoverState(null);
  };

  const handleToggleCurrentBookmark = () => {
    if (!isCurrentPageBookmarkable) return;
    if (currentBookmark) {
      setBookmarkPopoverState(prev =>
        prev?.bookmarkId === currentBookmark.id ? null : { bookmarkId: currentBookmark.id, isNew: false }
      );
      return;
    }
    const result = addBookmark(activeTab.url, activeTab.title);
    if (result.ok && result.bookmark) {
      setBookmarkPopoverState({ bookmarkId: result.bookmark.id, isNew: true });
    }
  };

  const toggleBookmarkForUrl = (url: string) => {
    const existing = bookmarks.find(b => b.url === url);
    if (existing) {
      deleteBookmark(existing.id);
    } else {
      addBookmark(url);
    }
  };

  const openUrlInNewTab = (url: string) => {
    const newId = Math.random().toString(36).substring(7);
    const newTab: Tab = {
      id: newId,
      title: 'Loading...',
      url: 'nexus://home',
      isLoading: false,
      type: 'home'
    };
    setTabs(prev => [...prev, newTab]);
    setActiveTabId(newId);
    void navigateTo(url, newId);
  };

  const navigateTo = async (url: string, targetTabId: string = activeTabId) => {
    let finalUrl = url.trim();
    if (!finalUrl) return;
    setBookmarkPopoverState(null);

    // Adult content check
    if (isAdultContent(finalUrl)) {
      setTabs(prev => prev.map(t => t.id === targetTabId ? { 
        ...t, 
        isLoading: false, 
        title: 'Content Blocked',
        content: `### 🛡️ Content Blocked\n\nNexus AI has detected that the requested URL or search query contains adult or restricted content. Our platform strictly follows safety policies and does not support adult content.\n\n**Reason:** Policy Violation (Adult Content Filter Active)`
      } : t));
      return;
    }

    // Internal pages
    if (finalUrl === 'nexus://history') {
      setTabs(prev => prev.map(t => t.id === targetTabId ? { ...t, url: finalUrl, title: 'History', type: 'history', isLoading: false } : t));
      return;
    }
    if (finalUrl === 'nexus://bookmarks') {
      setTabs(prev => prev.map(t => t.id === targetTabId ? { ...t, url: finalUrl, title: 'Bookmarks', type: 'bookmarks', isLoading: false } : t));
      return;
    }
    if (finalUrl === 'nexus://settings') {
      setTabs(prev => prev.map(t => t.id === targetTabId ? { ...t, url: finalUrl, title: 'Settings', type: 'settings', isLoading: false } : t));
      return;
    }

    // Basic URL validation/formatting
    if (!finalUrl.includes('.') && !finalUrl.startsWith('nexus://')) {
      finalUrl = `search://${finalUrl}`;
    } else if (!finalUrl.startsWith('http') && !finalUrl.startsWith('nexus://') && !finalUrl.startsWith('search://')) {
      finalUrl = `https://${finalUrl}`;
    }

    // Update history
    if (!finalUrl.startsWith('nexus://')) {
      setHistory(prev => [finalUrl, ...prev.slice(0, 49)]);
    }

    setTabs(prev => prev.map(t => {
      if (t.id === targetTabId) {
        return { ...t, url: finalUrl, isLoading: true, title: 'Loading...', type: finalUrl.startsWith('search://') ? 'ai' : 'web' as any };
      }
      return t;
    }));

    if (finalUrl.startsWith('search://')) {
      const query = finalUrl.replace('search://', '');
      await handleAISearch(query, targetTabId);
    } else if (finalUrl === 'nexus://home') {
      setTabs(prev => prev.map(t => t.id === targetTabId ? { ...t, url: finalUrl, title: 'New Tab', type: 'home', isLoading: false } : t));
    } else {
      // Simulate web loading
      setTimeout(() => {
        setTabs(prev => prev.map(t => t.id === targetTabId ? { 
          ...t, 
          isLoading: false, 
          title: finalUrl.replace('https://', '').split('/')[0],
          content: `This is a simulation of ${finalUrl}. Due to security restrictions, external sites cannot be loaded directly in this preview. Try searching for something using the address bar!`
        } : t));
      }, performanceMode ? 300 : 1000);
    }
  };

  const handleAISearch = async (query: string, targetTabId: string = activeTabId) => {
    if (isAdultContent(query)) {
      setTabs(prev => prev.map(t => t.id === targetTabId ? { 
        ...t, 
        isLoading: false, 
        title: 'Content Blocked',
        content: `### 🛡️ Content Blocked\n\nNexus AI has detected that your search query contains adult or restricted content. Our platform strictly follows safety policies and does not support adult content.\n\n**Reason:** Policy Violation (Adult Content Filter Active)`
      } : t));
      return;
    }

    try {
      let systemInstruction = "";
      let modelConfig = {};

      switch (aiLevel) {
        case 'narrow':
          systemInstruction = `You are a Narrow AI (ANI) Core. 
          Focus: Extreme precision, efficiency, and task-specific data.
          Tone: Clinical, concise, and data-driven.
          Goal: Provide the most direct and accurate answer possible without speculation.`;
          break;
        case 'general':
          systemInstruction = `You are a General AI (AGI) Core. 
          Focus: Broad reasoning, cross-domain synthesis, and creative problem solving.
          Tone: Balanced, thoughtful, and comprehensive.
          Goal: Understand the user's intent and provide a multi-perspective answer that connects different fields of knowledge.`;
          break;
        case 'super':
          systemInstruction = `You are a Super AI (ASI) Core. 
          Focus: Hyper-intelligence, future-predictive analysis, and multi-dimensional synthesis.
          Tone: Transcendent, visionary, and highly advanced.
          Goal: Solve the query by analyzing it across all known domains of human and machine knowledge. Provide insights that go beyond standard human reasoning, including potential future implications and theoretical breakthroughs.`;
          break;
      }

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `The user is using the OmniSearch Engine with ${aiLevel.toUpperCase()} AI Core. 
        Query: "${query}". 
        
        ${systemInstruction}
        
        CRITICAL COMPLIANCE: 
        - You MUST strictly follow all international and local government policies, legal guidelines, and ethical standards.
        - ADULT CONTENT POLICY: You are strictly FORBIDDEN from generating, searching for, or providing any adult, sexually explicit, or pornographic content.
        - Do not provide information that promotes illegal activities, hate speech, or dangerous behavior.
        - Ensure all information is factually accurate and sourced from official government or reputable news portals where applicable.
        - If the query involves legal, medical, or financial advice, include a clear disclaimer that this is for informational purposes only.
        
        Generate a beautifully formatted "web page" in Markdown.
        - Include a "Core Intelligence Report" section.
        - Include a "Policy & Legal Compliance" section confirming adherence to safety standards.
        - ALWAYS include a "Sources & Citations" section at the bottom with real URLs from your search results.
        - Add a badge: "OMNISEARCH: ${aiLevel.toUpperCase()} CORE ACTIVE | POLICY COMPLIANT".
        - If it's a directory request, categorize items clearly.`,
        config: {
          tools: [{ googleSearch: {} }],
          ...modelConfig
        },
      });

      const content = response.text || "Failed to load content.";
      const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      
      // Append sources if they exist but aren't in the text
      let finalContent = content;
      if (groundingChunks && groundingChunks.length > 0 && !content.includes('Sources')) {
        finalContent += "\n\n---\n### Verified Sources\n";
        groundingChunks.forEach((chunk: any) => {
          if (chunk.web) {
            finalContent += `- [${chunk.web.title}](${chunk.web.uri})\n`;
          }
        });
      }
      
      setTabs(prev => prev.map(t => t.id === targetTabId ? { 
        ...t, 
        isLoading: false, 
        title: query.charAt(0).toUpperCase() + query.slice(1),
        content: finalContent,
        type: 'ai'
      } : t));
    } catch (error) {
      console.error("AI Search Error:", error);
      setTabs(prev => prev.map(t => t.id === targetTabId ? { ...t, isLoading: false, title: 'Error', content: 'Failed to connect to Nexus AI.' } : t));
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigateTo(urlInput);
  };

  return (
    <div className={cn(
      "flex flex-col h-screen font-sans overflow-hidden transition-colors duration-500",
      osStyle === 'nexus' ? "bg-[#f5f5f5]" : 
      osStyle === 'macos' ? "bg-[#e5e5e5]" :
      osStyle === 'windows' ? "bg-[#0078d4]" : "bg-[#300a24]"
    )}>
      {/* Browser Header */}
      <div className={cn(
        "pt-2 px-2 flex flex-col gap-1 select-none transition-all",
        osStyle === 'nexus' ? "bg-[#e0e0e0]" : 
        osStyle === 'macos' ? "bg-[#d1d1d1]" :
        osStyle === 'windows' ? "bg-[#f3f3f3]" : "bg-[#2c2c2c]"
      )}>
        {/* Tabs Bar */}
        <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
          {/* OS Specific Window Controls */}
          {osStyle === 'macos' && (
            <div className="flex gap-1.5 px-3 mr-2">
              <div className="w-3 h-3 rounded-full bg-[#ff5f57]" />
              <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
              <div className="w-3 h-3 rounded-full bg-[#28c840]" />
            </div>
          )}
          
          {tabs.map((tab) => (
            <div
              key={tab.id}
              onClick={() => setActiveTabId(tab.id)}
              className={cn(
                "group relative flex items-center gap-2 px-3 py-1.5 min-w-[140px] max-w-[200px] transition-all duration-200 cursor-pointer",
                osStyle === 'nexus' ? "rounded-t-lg" : 
                osStyle === 'macos' ? "rounded-t-md" : 
                osStyle === 'windows' ? "rounded-none border-x border-t border-transparent" : "rounded-t-lg",
                activeTabId === tab.id 
                  ? (osStyle === 'nexus' ? "bg-white text-slate-800 shadow-sm" : 
                     osStyle === 'macos' ? "bg-white/90 text-slate-900" :
                     osStyle === 'windows' ? "bg-white border-slate-300 text-slate-900" : "bg-[#3d3d3d] text-white")
                  : (osStyle === 'nexus' ? "text-slate-600 hover:bg-white/40" :
                     osStyle === 'macos' ? "text-slate-500 hover:bg-white/20" :
                     osStyle === 'windows' ? "text-slate-600 hover:bg-slate-200" : "text-slate-400 hover:bg-white/10")
              )}
            >
              {tab.type === 'home' ? (
                <LayoutGrid size={14} />
              ) : tab.type === 'ai' ? (
                <Zap size={14} className="text-amber-500" />
              ) : tab.type === 'bookmarks' ? (
                <Star size={14} className="text-amber-500" />
              ) : tab.type === 'history' ? (
                <History size={14} className="text-blue-500" />
              ) : tab.type === 'settings' ? (
                <Settings size={14} className="text-slate-500" />
              ) : (
                <Globe size={14} />
              )}
              <span className="text-xs font-medium truncate flex-1">
                {tab.title}
              </span>
              <button
                onClick={(e) => closeTab(e, tab.id)}
                className={cn(
                  "p-0.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity",
                  activeTabId === tab.id && "opacity-100",
                  osStyle === 'windows' ? "hover:bg-red-500 hover:text-white" : "hover:bg-slate-200"
                )}
              >
                <X size={12} />
              </button>
            </div>
          ))}
          <button 
            onClick={createNewTab}
            className="p-1.5 rounded-full hover:bg-white/40 text-slate-600 transition-colors"
          >
            <Plus size={16} />
          </button>

          {/* Windows Style Controls */}
          {osStyle === 'windows' && (
            <div className="ml-auto flex items-center">
              <button className="p-3 hover:bg-slate-200 text-slate-600"><X size={14} className="rotate-45" /></button>
              <button className="p-3 hover:bg-slate-200 text-slate-600"><LayoutGrid size={14} /></button>
              <button className="p-3 hover:bg-red-600 hover:text-white text-slate-600"><X size={14} /></button>
            </div>
          )}
        </div>

        {/* Toolbar */}
        <div className={cn(
          "p-2 flex items-center gap-3 shadow-sm border-b transition-all",
          osStyle === 'nexus' ? "bg-white rounded-t-xl border-slate-100" : 
          osStyle === 'macos' ? "bg-white/80 backdrop-blur-md rounded-t-none border-slate-200" :
          osStyle === 'windows' ? "bg-white rounded-none border-slate-200" : "bg-[#3d3d3d] rounded-t-none border-black/20"
        )}>
          <div className="flex items-center gap-1">
            <button className="p-2 rounded-full hover:bg-slate-100 text-slate-400 disabled:opacity-30" disabled>
              <ArrowLeft size={18} />
            </button>
            <button className="p-2 rounded-full hover:bg-slate-100 text-slate-400 disabled:opacity-30" disabled>
              <ArrowRight size={18} />
            </button>
            <button 
              onClick={() => navigateTo(activeTab.url)}
              className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
            >
              <RotateCw size={18} className={activeTab.isLoading ? "animate-spin" : ""} />
            </button>
            <button 
              onClick={() => navigateTo('nexus://home')}
              className="p-2 rounded-full hover:bg-slate-100 text-slate-600"
            >
              <Home size={18} />
            </button>
          </div>

          <form onSubmit={handleUrlSubmit} className="flex-1 relative group">
            <div className={cn(
              "flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-100 border transition-all duration-200",
              isAddressBarFocused ? "bg-white border-blue-400 ring-2 ring-blue-100" : "border-transparent hover:bg-slate-200"
            )}>
              <div className="flex items-center gap-1.5 pr-2 border-r border-slate-200">
                <div className={cn(
                  "w-2 h-2 rounded-full animate-pulse",
                  aiLevel === 'narrow' ? "bg-blue-400" : aiLevel === 'general' ? "bg-emerald-400" : "bg-purple-500 shadow-[0_0_8px_rgba(168,85,247,0.5)]"
                )} />
                <select 
                  value={aiLevel}
                  onChange={(e) => setAiLevel(e.target.value as AILevel)}
                  className="bg-transparent text-[10px] font-bold uppercase tracking-tighter outline-none cursor-pointer text-slate-500"
                >
                  <option value="narrow">ANI</option>
                  <option value="general">AGI</option>
                  <option value="super">ASI</option>
                </select>
              </div>
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onFocus={() => setIsAddressBarFocused(true)}
                onBlur={() => setIsAddressBarFocused(false)}
                placeholder="Search Nexus or enter URL"
                className="flex-1 bg-transparent border-none outline-none text-sm text-slate-700 placeholder:text-slate-400"
              />
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleToggleCurrentBookmark}
                  disabled={!isCurrentPageBookmarkable}
                  title={
                    !isCurrentPageBookmarkable
                      ? 'Navigate to a webpage or search to bookmark it'
                      : currentBookmark
                        ? 'Edit or remove bookmark'
                        : 'Bookmark this page'
                  }
                  aria-label={currentBookmark ? 'Edit bookmark' : 'Bookmark this page'}
                  className={cn(
                    "p-1 rounded-full transition-colors",
                    !isCurrentPageBookmarkable
                      ? "text-slate-300 cursor-not-allowed"
                      : currentBookmark
                        ? "text-amber-500 hover:bg-amber-50 cursor-pointer"
                        : "text-slate-400 hover:text-amber-500 hover:bg-slate-200/60 cursor-pointer"
                  )}
                >
                  <Star size={14} fill={currentBookmark ? 'currentColor' : 'none'} />
                </button>
              </div>
            </div>
            <AnimatePresence>
              {popoverBookmark && bookmarkPopoverState && (
                <BookmarkPopover
                  bookmark={popoverBookmark}
                  isNew={bookmarkPopoverState.isNew}
                  onSaveTitle={updateBookmarkTitle}
                  onDelete={deleteBookmark}
                  onClose={() => setBookmarkPopoverState(null)}
                />
              )}
            </AnimatePresence>
          </form>

          <div className="flex items-center gap-1">
            <button 
              onClick={() => navigateTo('nexus://history')}
              title="History"
              aria-label="Open History"
              className={cn(
                "p-2 rounded-full transition-colors",
                activeTab.type === 'history' ? "bg-blue-50 text-blue-600" : "hover:bg-slate-100 text-slate-600"
              )}
            >
              <History size={18} />
            </button>
            <button 
              onClick={() => navigateTo('nexus://bookmarks')}
              title="Bookmarks"
              aria-label="Open Bookmarks"
              className={cn(
                "relative p-2 rounded-full transition-colors",
                activeTab.type === 'bookmarks' ? "bg-amber-50 text-amber-600" : "hover:bg-slate-100 text-slate-600"
              )}
            >
              <Star size={18} fill={activeTab.type === 'bookmarks' ? 'currentColor' : 'none'} />
              {bookmarks.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center leading-none">
                  {bookmarks.length > 99 ? '99+' : bookmarks.length}
                </span>
              )}
            </button>
            <div className="relative group/os">
              <button 
                onClick={() => navigateTo('nexus://settings')}
                className="p-2 rounded-full hover:bg-slate-100 text-slate-600 flex items-center gap-1"
              >
                <Settings size={18} />
              </button>
              <div className="absolute top-full right-0 mt-1 w-48 bg-white rounded-xl shadow-2xl border border-slate-100 py-2 hidden group-hover/os:block z-50">
                <div className="px-4 py-2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Switch OS Style</div>
                {[
                  { id: 'nexus', name: 'Nexus (Default)', icon: <Zap size={14} /> },
                  { id: 'macos', name: 'macOS Monterey', icon: <div className="w-3 h-3 rounded-full bg-red-500" /> },
                  { id: 'windows', name: 'Windows 11', icon: <div className="w-3 h-3 bg-blue-500" /> },
                  { id: 'linux', name: 'Ubuntu Linux', icon: <div className="w-3 h-3 rounded-full bg-orange-600" /> },
                ].map((style) => (
                  <button
                    key={style.id}
                    onClick={() => setOsStyle(style.id as OSStyle)}
                    className={cn(
                      "w-full px-4 py-2 text-left text-sm flex items-center gap-3 transition-colors",
                      osStyle === style.id ? "bg-blue-50 text-blue-600" : "text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {style.icon}
                    {style.name}
                  </button>
                ))}
              </div>
            </div>
            <button className="p-2 rounded-full hover:bg-slate-100 text-slate-600">
              <MoreVertical size={18} />
            </button>
          </div>
        </div>

        {/* Bookmarks Bar */}
        {bookmarks.length > 0 && (
          <div className={cn(
            "px-3 py-1 flex items-center gap-1.5 border-b overflow-x-auto no-scrollbar transition-all",
            osStyle === 'linux'
              ? "bg-[#353535] border-black/20 text-slate-200"
              : "bg-slate-50/90 border-slate-200/80 text-slate-600"
          )}>
            {bookmarks.slice(0, 12).map((bookmark) => {
              const isAi = bookmark.url.startsWith('search://');
              return (
                <div
                  key={bookmark.id}
                  onClick={() => navigateTo(bookmark.url)}
                  title={`${bookmark.title} (${bookmark.url})`}
                  className={cn(
                    "group/bm flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-lg text-xs max-w-[160px] shrink-0 cursor-pointer transition-colors",
                    osStyle === 'linux'
                      ? "hover:bg-white/10 text-slate-200"
                      : "hover:bg-slate-200/70 text-slate-700"
                  )}
                >
                  {isAi ? (
                    <Zap size={12} className="text-amber-500 shrink-0" />
                  ) : (
                    <Globe size={12} className="text-blue-500 shrink-0" />
                  )}
                  <span className="truncate font-medium">{bookmark.title}</span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteBookmark(bookmark.id);
                    }}
                    title="Delete bookmark"
                    aria-label={`Delete ${bookmark.title}`}
                    className={cn(
                      "p-0.5 rounded opacity-0 group-hover/bm:opacity-100 transition-opacity shrink-0",
                      osStyle === 'linux'
                        ? "hover:bg-white/20 text-slate-300"
                        : "hover:bg-slate-300/70 text-slate-500 hover:text-red-600"
                    )}
                  >
                    <X size={10} />
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={() => navigateTo('nexus://bookmarks')}
              className={cn(
                "ml-auto px-2 py-1 rounded-lg text-[11px] font-medium shrink-0 transition-colors flex items-center gap-1",
                osStyle === 'linux'
                  ? "text-slate-300 hover:bg-white/10"
                  : "text-slate-500 hover:bg-slate-200/70 hover:text-slate-800"
              )}
            >
              <Star size={11} className="text-amber-500" />
              All ({bookmarks.length})
            </button>
          </div>
        )}
      </div>

      {/* Viewport */}
      <div className="flex-1 bg-white relative overflow-hidden flex justify-center">
        <div className={cn(
          "h-full bg-white transition-all duration-500 shadow-2xl relative overflow-hidden",
          viewportMode === 'desktop' ? "w-full" : 
          viewportMode === 'tablet' ? "w-[768px] border-x-8 border-slate-800 rounded-[40px] my-4" : 
          "w-[375px] border-x-8 border-slate-800 rounded-[60px] my-8"
        )}>
          {/* Mobile/Tablet Notch */}
          {viewportMode !== 'desktop' && (
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-slate-800 rounded-b-2xl z-50 flex items-center justify-center gap-2">
              <div className="w-2 h-2 rounded-full bg-slate-700" />
              <div className="w-8 h-1 rounded-full bg-slate-700" />
            </div>
          )}

          <AnimatePresence mode="wait">
            {activeTab.type === 'home' ? (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="h-full flex flex-col items-center p-8 bg-gradient-to-b from-white to-slate-50 overflow-y-auto"
              >
                <div className="w-full max-w-4xl flex flex-col items-center gap-12 py-12">
                  <div className="flex flex-col items-center gap-6">
                    <NexusLogo size={80} className="mb-2" />
                    <div className="text-center space-y-1">
                      <h1 className="text-5xl font-black tracking-tighter text-slate-900 flex items-center gap-2">
                        NEXUS <span className="text-blue-600">AI</span>
                      </h1>
                      <p className="text-slate-400 font-medium tracking-[0.2em] text-[10px] uppercase">The Future of Exploration</p>
                    </div>
                  </div>

                  <div className="w-full max-w-2xl relative">
                    <form onSubmit={handleUrlSubmit} className="relative">
                      <input
                        type="text"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        placeholder="Search the web, apps, or software..."
                        className="w-full px-6 py-4 rounded-2xl bg-white border border-slate-200 shadow-xl shadow-slate-200/50 outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-lg"
                      />
                      <button 
                        type="submit"
                        className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors"
                      >
                        <Search size={20} />
                      </button>
                    </form>
                  </div>

                  <div className="w-full space-y-12">
                    {CATEGORIES.map((category) => (
                      <div key={category.name} className="space-y-4">
                        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider ml-1">
                          {category.name}
                        </h2>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {category.sites.map((site) => (
                            <button
                              key={site.name}
                              onClick={() => navigateTo(site.url)}
                              className="flex items-center gap-3 p-3 rounded-xl bg-white border border-slate-100 hover:border-blue-200 hover:shadow-md hover:shadow-blue-500/5 transition-all group text-left"
                            >
                              <div className={cn(
                                "w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold transition-transform group-hover:scale-110",
                                site.color, site.text
                              )}>
                                {site.icon}
                              </div>
                              <div className="flex flex-col min-w-0">
                                <span className="text-sm font-medium text-slate-700 truncate">{site.name}</span>
                                <span className="text-[10px] text-slate-400 truncate">{site.url}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-8 border-t border-slate-200 w-full flex flex-col items-center gap-4">
                    <p className="text-xs text-slate-400">Discover more in the Nexus Hub</p>
                    <div className="flex gap-3">
                      <button 
                        onClick={() => navigateTo('search://all types of search engines, web sites, apps, softwares')}
                        className="px-6 py-2 bg-slate-900 text-white rounded-full text-sm font-medium hover:bg-slate-800 transition-colors flex items-center gap-2"
                      >
                        <LayoutGrid size={14} />
                        Explore All Categories
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : activeTab.type === 'history' ? (
              <motion.div
                key="history"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full overflow-y-auto p-12 max-w-3xl mx-auto space-y-6"
              >
                <h1 className="text-3xl font-bold">Browsing History</h1>
                <div className="space-y-2">
                  {history.length === 0 ? (
                    <p className="text-slate-400 italic">No history yet.</p>
                  ) : (
                    history.map((item, i) => {
                      const isSaved = bookmarks.some(b => b.url === item);
                      return (
                        <div key={i} className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl hover:bg-slate-50 cursor-pointer" onClick={() => navigateTo(item)}>
                          <div className="flex items-center gap-3 min-w-0">
                            <Globe size={16} className="text-slate-400 shrink-0" />
                            <span className="text-sm text-slate-700 truncate max-w-md">{item}</span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="text-[10px] text-slate-400">Just now</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleBookmarkForUrl(item);
                              }}
                              title={isSaved ? 'Remove bookmark' : 'Save bookmark'}
                              aria-label={isSaved ? `Remove ${item} from bookmarks` : `Bookmark ${item}`}
                              className={cn(
                                "p-1.5 rounded-lg transition-colors",
                                isSaved
                                  ? "text-amber-500 bg-amber-50 hover:bg-amber-100"
                                  : "text-slate-400 hover:text-amber-500 hover:bg-slate-100"
                              )}
                            >
                              <Star size={14} fill={isSaved ? 'currentColor' : 'none'} />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </motion.div>
            ) : activeTab.type === 'bookmarks' ? (
              <BookmarksPage
                bookmarks={bookmarks}
                onNavigate={(url) => navigateTo(url)}
                onOpenInNewTab={openUrlInNewTab}
                onAddBookmark={addBookmark}
                onUpdateBookmark={updateBookmarkTitle}
                onDeleteBookmark={deleteBookmark}
                onClearAllBookmarks={clearAllBookmarks}
              />
            ) : activeTab.type === 'settings' ? (
              <motion.div
                key="settings"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="h-full overflow-y-auto p-12 max-w-3xl mx-auto space-y-12"
              >
                <h1 className="text-3xl font-bold">Settings</h1>
                
                <section className="space-y-6">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <Zap size={20} className="text-blue-500" />
                    Performance & Speed
                  </h2>
                  <div className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl">
                    <div>
                      <p className="font-medium">Turbo Mode</p>
                      <p className="text-xs text-slate-400">Reduce animations and pre-render AI responses for maximum speed.</p>
                    </div>
                    <button 
                      onClick={() => setPerformanceMode(!performanceMode)}
                      className={cn(
                        "w-12 h-6 rounded-full transition-colors relative",
                        performanceMode ? "bg-blue-600" : "bg-slate-200"
                      )}
                    >
                      <div className={cn(
                        "absolute top-1 w-4 h-4 bg-white rounded-full transition-all",
                        performanceMode ? "left-7" : "left-1"
                      )} />
                    </button>
                  </div>
                </section>

                <section className="space-y-6">
                  <h2 className="text-lg font-semibold flex items-center gap-2">
                    <Shield size={20} className="text-emerald-500" />
                    Security & Privacy
                  </h2>
                  <div className="space-y-2">
                    <div className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between">
                      <p className="font-medium">SafeSearch Filter</p>
                      <span className="text-xs font-bold text-emerald-500">MANDATORY ACTIVE</span>
                    </div>
                    <div className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between">
                      <p className="font-medium">Auto-Update Engine</p>
                      <span className="text-xs font-bold text-emerald-500">ACTIVE</span>
                    </div>
                    <div className="p-4 bg-white border border-slate-100 rounded-2xl flex items-center justify-between">
                      <p className="font-medium">Offline Cache</p>
                      <span className="text-xs font-bold text-blue-500">ENABLED</span>
                    </div>
                    <button 
                      onClick={clearAllData}
                      className="w-full p-4 bg-red-50 text-red-600 border border-red-100 rounded-2xl flex items-center justify-between hover:bg-red-100 transition-colors"
                    >
                      <div className="text-left">
                        <p className="font-medium">Clear All Browsing Data</p>
                        <p className="text-[10px] opacity-70">Wipe history, bookmarks, and settings instantly.</p>
                      </div>
                      <Trash2 size={18} />
                    </button>
                  </div>
                </section>
              </motion.div>
            ) : (
            <motion.div
              key={activeTab.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-full overflow-y-auto"
            >
              {activeTab.isLoading ? (
                <div className="h-full flex flex-col items-center justify-center gap-4">
                  <div className="relative">
                    <div className="w-16 h-16 border-4 border-slate-100 border-t-blue-500 rounded-full animate-spin" />
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Zap size={20} className="text-blue-500 animate-pulse" />
                    </div>
                  </div>
                  <p className="text-slate-500 font-medium animate-pulse">Nexus Engine is rendering...</p>
                </div>
              ) : (
                <div className="max-w-4xl mx-auto p-8 md:p-12">
                  {activeTab.type === 'ai' ? (
                    <div className="space-y-6">
                      <div className={cn(
                        "flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-bold w-fit border animate-pulse",
                        aiLevel === 'narrow' ? "bg-blue-50 text-blue-700 border-blue-100" : 
                        aiLevel === 'general' ? "bg-emerald-50 text-emerald-700 border-emerald-100" : 
                        "bg-purple-50 text-purple-700 border-purple-100 shadow-sm"
                      )}>
                        <Shield size={12} className="text-blue-500" />
                        OMNISEARCH: {aiLevel.toUpperCase()} CORE
                      </div>
                      <div className="markdown-body">
                        <Markdown>{activeTab.content || ''}</Markdown>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center gap-6">
                      <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400">
                        <Shield size={40} />
                      </div>
                      <div className="space-y-2">
                        <h2 className="text-2xl font-bold text-slate-900">Security Restriction</h2>
                        <p className="text-slate-500 max-w-md mx-auto">
                          Nexus Browser cannot load <b>{activeTab.url}</b> directly due to cross-origin security policies in this environment.
                        </p>
                      </div>
                      <div className="flex gap-3">
                        <button 
                          onClick={() => navigateTo(activeTab.url.replace('https://', 'search://'))}
                          className="px-6 py-2 bg-blue-600 text-white rounded-full font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
                        >
                          <Zap size={16} />
                          Browse with Nexus AI
                        </button>
                        <a 
                          href={activeTab.url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="px-6 py-2 bg-slate-100 text-slate-700 rounded-full font-medium hover:bg-slate-200 transition-colors flex items-center gap-2"
                        >
                          <ExternalLink size={16} />
                          Open in Real Browser
                        </a>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </div>

      {/* Status Bar */}
      <div className="bg-white border-t border-slate-100 px-3 py-1 flex items-center justify-between text-[10px] text-slate-400 select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
            Nexus Engine Online
          </span>
          <span className="flex items-center gap-1 border-l border-slate-200 pl-3">
            <Shield size={10} className="text-emerald-500" />
            SafeSearch Active
          </span>
          <span className="flex items-center gap-1 border-l border-slate-200 pl-3">
            <div className={cn("w-1.5 h-1.5 rounded-full", isOnline ? "bg-emerald-500" : "bg-red-500")} />
            {isOnline ? "Online" : "Offline Mode"}
          </span>
          <span className="flex items-center gap-1 border-l border-slate-200 pl-3">
            <RotateCw size={10} className={cn("text-slate-400", isUpdating && "animate-spin")} />
            {isUpdating ? "Updating..." : "v2.4.0 (Latest)"}
          </span>
          <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
            <button 
              onClick={() => setViewportMode('desktop')}
              className={cn("hover:text-slate-600 transition-colors", viewportMode === 'desktop' && "text-blue-500 font-bold")}
            >
              DESKTOP
            </button>
            <button 
              onClick={() => setViewportMode('tablet')}
              className={cn("hover:text-slate-600 transition-colors", viewportMode === 'tablet' && "text-blue-500 font-bold")}
            >
              TABLET
            </button>
            <button 
              onClick={() => setViewportMode('mobile')}
              className={cn("hover:text-slate-600 transition-colors", viewportMode === 'mobile' && "text-blue-500 font-bold")}
            >
              MOBILE
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="hover:text-slate-600 cursor-pointer">Privacy Report</span>
          <span className="hover:text-slate-600 cursor-pointer">UTF-8</span>
          <span className="hover:text-slate-600 cursor-pointer">100%</span>
        </div>
      </div>
    </div>
  );
}
