'use client';

import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Search, X } from 'lucide-react';

interface SearchInputProps {
  label: string;
  options: Array<{ code: string; name: string }>;
  value: string;
  onChange: (code: string, name: string) => void;
  disabled?: boolean;
}

export default function SearchInput({ label, options, value, onChange, disabled = false }: SearchInputProps) {
  const [search, setSearch] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filteredOptions = options.filter(opt =>
    opt.name.toLowerCase().includes(search.toLowerCase())
  );

  const selectedOption = options.find(opt => opt.code === value);

  const handleSelect = (option: { code: string; name: string }) => {
    onChange(option.code, option.name);
    setSearch('');
    setIsOpen(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen && filteredOptions.length > 0) {
      if (e.key === 'ArrowDown' || e.key === 'Enter') {
        setIsOpen(true);
        e.preventDefault();
        return;
      }
    }

    if (!isOpen) return;

    switch (e.key) {
      case 'ArrowDown':
        setHighlightedIndex(prev => (prev + 1) % filteredOptions.length);
        e.preventDefault();
        break;
      case 'ArrowUp':
        setHighlightedIndex(prev => (prev - 1 + filteredOptions.length) % filteredOptions.length);
        e.preventDefault();
        break;
      case 'Enter':
        if (filteredOptions[highlightedIndex]) {
          handleSelect(filteredOptions[highlightedIndex]);
        }
        e.preventDefault();
        break;
      case 'Escape':
        setIsOpen(false);
        setSearch('');
        e.preventDefault();
        break;
    }
  };

  const handleClear = () => {
    onChange('', '');
    setSearch('');
  };

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <label className="text-slate-300 block mb-2.5 text-sm font-semibold tracking-wide">{label}</label>
      <div className="relative">
        <div className="absolute left-3 top-3.5 text-slate-400 pointer-events-none">
          <Search className="w-4 h-4" />
        </div>
        <input
          ref={inputRef}
          type="text"
          value={selectedOption && !isOpen && !search ? selectedOption.name : search}
          onChange={(e) => {
            setSearch(e.target.value);
            setIsOpen(true);
            setHighlightedIndex(0);
          }}
          onFocus={() => {
            if (filteredOptions.length > 0) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={`Digite para buscar ${label.toLowerCase()}...`}
          className="w-full bg-gradient-to-r from-slate-700 to-slate-800 text-white p-3 pl-10 rounded-lg border border-slate-600 hover:border-orange-500/50 focus:border-orange-500 focus:outline-none transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg pr-10"
        />
        {selectedOption && !isOpen && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-3.5 text-slate-400 hover:text-orange-500 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
        {!selectedOption && !isOpen && (
          <ChevronDown className="absolute right-3 top-3.5 w-4 h-4 text-slate-400 pointer-events-none" />
        )}
      </div>

      {isOpen && filteredOptions.length > 0 && (
        <div className="absolute top-full left-0 right-0 bg-gradient-to-b from-slate-700 to-slate-800 border border-slate-600 rounded-lg mt-2 z-50 max-h-72 overflow-y-auto shadow-2xl backdrop-blur-sm">
          <div className="sticky top-0 bg-slate-800/95 px-3 py-2 border-b border-slate-600">
            <p className="text-xs text-slate-400 font-semibold">
              {filteredOptions.length} resultado{filteredOptions.length !== 1 ? 's' : ''} encontrado{filteredOptions.length !== 1 ? 's' : ''}
            </p>
          </div>
          {filteredOptions.map((option, idx) => (
            <button
              key={option.code}
              onClick={() => handleSelect(option)}
              className={`w-full text-left px-4 py-3.5 hover:bg-orange-500/20 transition-all duration-150 border-b border-slate-700 last:border-b-0 flex items-center gap-3 ${
                idx === highlightedIndex ? 'bg-orange-500/30 border-l-2 border-l-orange-500' : ''
              } ${idx === highlightedIndex ? 'text-orange-400 font-medium' : 'text-slate-300'}`}
            >
              <div className="flex-1">
                <p>{option.name}</p>
              </div>
              {idx === highlightedIndex && (
                <span className="text-orange-400 font-bold">→</span>
              )}
            </button>
          ))}
        </div>
      )}

      {isOpen && search && filteredOptions.length === 0 && (
        <div className="absolute top-full left-0 right-0 bg-gradient-to-b from-slate-700 to-slate-800 border border-slate-600 rounded-lg mt-2 z-50 shadow-2xl p-4">
          <p className="text-slate-400 text-center text-sm">
            Nenhum resultado para "<span className="text-orange-400 font-semibold">{search}</span>"
          </p>
        </div>
      )}
    </div>
  );
}
