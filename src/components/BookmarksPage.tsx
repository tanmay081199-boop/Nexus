import React, { useState, useMemo } from 'react';
import {
  Star,
  Globe,
  Zap,
  Trash2,
  Search,
  Plus,
  ExternalLink,
  Pencil,
  Check,
  X,
  ShieldAlert,
} from 'lucide-react';
import { motion } from 'motion/react';
import { Bookmark } from '../types';

interface BookmarksPageProps {
  bookmarks: Bookmark[];
  onNavigate: (url: string) => void;
  onOpenInNewTab: (url: string) => void;
  onAddBookmark: (url: string, title?: string) => { ok: boolean; error?: string };
  onUpdateBookmark: (id: string, title: string) => void;
  onDeleteBookmark: (id: string) => void;
  onClearAllBookmarks: () => void;
}

const formatSavedDate = (timestamp: number): string => {
  const diffMs = Date.now() - timestamp;
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return new Date(timestamp).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const BookmarksPage: React.FC<BookmarksPageProps> = ({
  bookmarks,
  onNavigate,
  onOpenInNewTab,
  onAddBookmark,
  onUpdateBookmark,
  onDeleteBookmark,
  onClearAllBookmarks,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newUrl, setNewUrl] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [addError, setAddError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  const filteredBookmarks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return bookmarks;
    return bookmarks.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.url.toLowerCase().includes(q)
    );
  }, [bookmarks, searchQuery]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAddError(null);
    const result = onAddBookmark(newUrl, newTitle);
    if (!result.ok) {
      setAddError(result.error || 'Could not save bookmark.');
      return;
    }
    setNewUrl('');
    setNewTitle('');
    setShowAddForm(false);
  };

  const startEditing = (e: React.MouseEvent, bookmark: Bookmark) => {
    e.stopPropagation();
    setEditingId(bookmark.id);
    setEditingTitle(bookmark.title);
  };

  const commitEditing = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) {
      onUpdateBookmark(id, trimmed);
    }
    setEditingId(null);
  };

  return (
    <motion.div
      key="bookmarks"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full overflow-y-auto p-8 md:p-12 max-w-3xl mx-auto space-y-6"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 border border-amber-100 text-amber-500 flex items-center justify-center">
            <Star size={20} fill="currentColor" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Bookmarks</h1>
            <p className="text-xs text-slate-400">
              {bookmarks.length === 0
                ? 'Save your favorite websites and AI searches for quick access'
                : `${bookmarks.length} saved ${bookmarks.length === 1 ? 'bookmark' : 'bookmarks'}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setShowAddForm((prev) => !prev);
              setAddError(null);
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-xl text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Plus size={16} />
            Add Bookmark
          </button>

          {bookmarks.length > 0 && (
            confirmClearAll ? (
              <div className="flex items-center gap-1.5 bg-red-50 border border-red-200 px-3 py-1.5 rounded-xl">
                <span className="text-xs font-medium text-red-700">Delete all?</span>
                <button
                  type="button"
                  onClick={() => {
                    onClearAllBookmarks();
                    setConfirmClearAll(false);
                  }}
                  className="px-2 py-0.5 text-xs font-semibold bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                >
                  Confirm
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-white rounded-lg transition-colors"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="px-3 py-2 text-sm font-medium text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
              >
                Clear All
              </button>
            )
          )}
        </div>
      </div>

      {/* Add Bookmark Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddSubmit}
          className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-800">Add a New Bookmark</h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X size={16} />
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">URL or Search Query *</label>
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="e.g. github.com or https://nasa.gov"
                required
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-500">Title (optional)</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. GitHub"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
              />
            </div>
          </div>
          {addError && (
            <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 border border-red-100 px-3 py-2 rounded-xl">
              <ShieldAlert size={14} />
              <span>{addError}</span>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-200/70 rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-colors"
            >
              Save Bookmark
            </button>
          </div>
        </form>
      )}

      {/* Search Bar */}
      {bookmarks.length > 0 && (
        <div className="relative">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter bookmarks by name or URL..."
            className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-slate-200 rounded-xl outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {/* Bookmark List */}
      <div className="space-y-2">
        {bookmarks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-6 bg-slate-50/70 border border-dashed border-slate-200 rounded-2xl text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-white border border-slate-200 text-slate-300 flex items-center justify-center shadow-sm">
              <Star size={24} />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-700">No bookmarks saved yet</p>
              <p className="text-xs text-slate-400 max-w-sm">
                Click the star icon inside the address bar on any webpage or AI search to save it here, or click &ldquo;Add Bookmark&rdquo; above.
              </p>
            </div>
          </div>
        ) : filteredBookmarks.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-400">
            No bookmarks match &ldquo;{searchQuery}&rdquo;.
          </div>
        ) : (
          filteredBookmarks.map((bookmark) => {
            const isAiSearch = bookmark.url.startsWith('search://');
            const isEditing = editingId === bookmark.id;

            return (
              <div
                key={bookmark.id}
                onClick={() => {
                  if (!isEditing) onNavigate(bookmark.url);
                }}
                className="group flex items-center justify-between gap-3 p-3.5 bg-white border border-slate-100 rounded-xl hover:border-blue-200 hover:bg-slate-50/80 transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      isAiSearch
                        ? 'bg-amber-50 text-amber-500'
                        : 'bg-blue-50 text-blue-600'
                    }`}
                  >
                    {isAiSearch ? <Zap size={16} /> : <Globe size={16} />}
                  </div>

                  <div className="min-w-0 flex-1">
                    {isEditing ? (
                      <div
                        className="flex items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="text"
                          value={editingTitle}
                          onChange={(e) => setEditingTitle(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitEditing(bookmark.id);
                            if (e.key === 'Escape') setEditingId(null);
                          }}
                          autoFocus
                          className="flex-1 px-2.5 py-1 text-sm bg-white border border-blue-400 rounded-lg outline-none focus:ring-2 focus:ring-blue-100"
                        />
                        <button
                          type="button"
                          onClick={() => commitEditing(bookmark.id)}
                          aria-label="Save title"
                          className="p-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
                        >
                          <Check size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          aria-label="Cancel editing"
                          className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <>
                        <p className="text-sm font-medium text-slate-800 truncate">
                          {bookmark.title}
                        </p>
                        <p className="text-xs text-slate-400 font-mono truncate">
                          {bookmark.url}
                        </p>
                      </>
                    )}
                  </div>
                </div>

                {!isEditing && (
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-[11px] text-slate-400 mr-2 hidden sm:inline">
                      {formatSavedDate(bookmark.createdAt)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenInNewTab(bookmark.url);
                      }}
                      title="Open in new tab"
                      aria-label={`Open ${bookmark.title} in new tab`}
                      className="p-2 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                    >
                      <ExternalLink size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => startEditing(e, bookmark)}
                      title="Rename bookmark"
                      aria-label={`Rename ${bookmark.title}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteBookmark(bookmark.id);
                      }}
                      title="Delete bookmark"
                      aria-label={`Delete ${bookmark.title}`}
                      className="p-2 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </motion.div>
  );
};
