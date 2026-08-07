import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, Check, Plus, X } from 'lucide-react';

export interface ComboboxOption {
  id: string;
  label: string;
  sublabel?: string;
}

interface SearchableComboboxProps {
  value: string;
  onChange: (value: string) => void;
  options: ComboboxOption[];
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  onQuickAdd?: () => void;
  quickAddLabel?: string;
  hasError?: boolean;
  className?: string;
}

export function SearchableCombobox({
  value,
  onChange,
  options,
  placeholder = 'Select an option...',
  searchPlaceholder = 'Type to search...',
  emptyText = 'No matching options found',
  onQuickAdd,
  quickAddLabel = '+ Add New',
  hasError = false,
  className = '',
}: SearchableComboboxProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Focus search input when dropdown opens
  useEffect(() => {
    if (!isOpen) {
      setSearchQuery('');
      return;
    }
    const timer = setTimeout(() => searchInputRef.current?.focus(), 50);
    return () => clearTimeout(timer);
  }, [isOpen]);

  const filteredOptions = options.filter((opt) => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      opt.label.toLowerCase().includes(query) ||
      (opt.sublabel && opt.sublabel.toLowerCase().includes(query))
    );
  });

  const selectedOption = options.find((opt) => opt.label === value || opt.id === value);
  const displayLabel = selectedOption ? selectedOption.label : value;

  const handleSelect = (optLabel: string) => {
    onChange(optLabel);
    setIsOpen(false);
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange('');
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Trigger Control */}
      <div
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls="combobox-dropdown-panel"
        aria-label={placeholder}
        onClick={() => setIsOpen(!isOpen)}
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsOpen(!isOpen);
          } else if (e.key === 'Escape') {
            setIsOpen(false);
          }
        }}
        className={`w-full bg-[var(--bg-card-hover)] border ${
          hasError ? 'border-red-500' : isOpen ? 'border-sky-aqua-500 ring-1 ring-sky-aqua-500/20' : 'border-[var(--bg-glass-border)]'
        } rounded-xl px-3.5 py-2.5 flex items-center justify-between cursor-pointer transition-all min-h-[44px] focus:outline-none focus:border-sky-aqua-500`}
      >
        <span className={`text-sm truncate ${displayLabel ? 'text-[var(--text-primary)] font-medium' : 'text-[var(--text-muted)]'}`}>
          {displayLabel || placeholder}
        </span>
        <div className="flex items-center gap-1.5 shrink-0 ml-2">
          {displayLabel && (
            <button
              type="button"
              onClick={handleClear}
              className="p-1 hover:bg-[var(--bg-card)] rounded-md text-[var(--text-muted)] hover:text-[var(--text-primary)] transition-colors"
              title="Clear selection"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <ChevronDown className={`w-4 h-4 text-[var(--text-muted)] transition-transform duration-200 ${isOpen ? 'rotate-180 text-sky-aqua-400' : ''}`} />
        </div>
      </div>

      {/* Floating Dropdown Panel */}
      {isOpen && (
        <div id="combobox-dropdown-panel" className="absolute z-50 left-0 right-0 mt-2 glass-card rounded-xl border border-[var(--bg-glass-border)] shadow-2xl overflow-hidden animate-fadeIn">
          {/* Search Bar Header */}
          <div className="p-2 border-b border-[var(--bg-glass-border)] bg-[var(--bg-primary)]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--text-muted)]" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-[var(--bg-card)] border border-[var(--bg-glass-border)] rounded-lg pl-9 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:border-sky-aqua-500"
              />
            </div>
          </div>

          {/* Options List */}
          <div className="max-h-56 overflow-y-auto p-1 divide-y divide-[var(--bg-glass-border)]/50">
            {filteredOptions.length > 0 ? (
              filteredOptions.map((opt) => {
                const isSelected = value === opt.label || value === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelect(opt.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg flex items-center justify-between transition-colors ${
                      isSelected
                        ? 'bg-sky-aqua-500/10 text-sky-aqua-400 font-semibold'
                        : 'hover:bg-[var(--bg-card-hover)] text-[var(--text-primary)]'
                    }`}
                  >
                    <div className="flex flex-col min-w-0 pr-2">
                      <span className="text-sm truncate">{opt.label}</span>
                      {opt.sublabel && (
                        <span className="text-xs text-[var(--text-muted)] truncate">{opt.sublabel}</span>
                      )}
                    </div>
                    {isSelected && <Check className="w-4 h-4 text-sky-aqua-400 shrink-0" />}
                  </button>
                );
              })
            ) : (
              <div className="px-3 py-4 text-center text-xs text-[var(--text-muted)]">
                {emptyText}
              </div>
            )}
          </div>

          {/* Optional Quick Add Footer */}
          {onQuickAdd && (
            <div className="p-1.5 border-t border-[var(--bg-glass-border)] bg-[var(--bg-primary)]">
              <button
                type="button"
                onClick={() => {
                  setIsOpen(false);
                  onQuickAdd();
                }}
                className="w-full px-3 py-2 text-xs font-semibold text-sky-aqua-400 hover:text-sky-aqua-300 bg-sky-aqua-500/10 hover:bg-sky-aqua-500/20 rounded-lg flex items-center justify-center gap-1.5 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{quickAddLabel}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
