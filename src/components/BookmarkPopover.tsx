import React, { useState, useEffect, useRef } from 'react';
import { Star, Trash2, Check, X } from 'lucide-react';
import { motion } from 'motion/react';
import { Bookmark } from '../types';

interface BookmarkPopoverProps {
  bookmark: Bookmark;
  isNew: boolean;
  onSaveTitle: (id: string, title: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export const BookmarkPopover: React.FC<BookmarkPopoverProps> = ({
  bookmark,
  isNew,
  onSaveTitle,
  onDelete,
  onClose,
}) => {
  const [title, setTitle] = useState(bookmark.title);
  const popoverRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setTitle(bookmark.title);
  }, [bookmark.id, bookmark.title]);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();

    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed) {
      onSaveTitle(bookmark.id, trimmed);
    }
    onClose();
  };

  return (
    <motion.div
      ref={popoverRef}
      initial={{ opacity: 0, y: -6, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.98 }}
      transition={{ duration: 0.15 }}
      className="absolute right-0 top-full mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200/80 p-4 z-50 text-slate-800"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-500 flex items-center justify-center">
            <Star size={14} fill="currentColor" />
          </div>
          <h3 className="text-sm font-semibold text-slate-900">
            {isNew ? 'Bookmark saved' : 'Edit bookmark'}
          </h3>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close bookmark editor"
          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
        >
          <X size={14} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="space-y-1">
          <label className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            Name
          </label>
          <input
            ref={inputRef}
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Bookmark name"
            className="w-full px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all"
          />
        </div>

        <div className="space-y-1">
          <span className="block text-[11px] font-medium text-slate-500 uppercase tracking-wider">
            URL
          </span>
          <p className="text-xs text-slate-500 font-mono truncate bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
            {bookmark.url}
          </p>
        </div>

        <div className="flex items-center justify-between pt-1">
          <button
            type="button"
            onClick={() => {
              onDelete(bookmark.id);
              onClose();
            }}
            className="px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 rounded-xl transition-colors flex items-center gap-1.5"
          >
            <Trash2 size={13} />
            Remove
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 text-xs font-medium bg-blue-600 text-white hover:bg-blue-700 rounded-xl transition-colors flex items-center gap-1.5 shadow-sm"
          >
            <Check size={13} />
            Done
          </button>
        </div>
      </form>
    </motion.div>
  );
};
