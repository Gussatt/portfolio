'use client';

import { Folder, FileText, ChevronRight, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ProfileImage from './ProfileImage';

const SidebarItem = ({ item, name, depth = 0, onSelect, onClose, selectedItem }) => {
  const [isOpen, setIsOpen] = useState(true);
  const isDirectory = item.type === 'directory';
  const displayName = item.label || name;
  const isActive = !isDirectory && selectedItem?.name === item.name;
  const childEntries = isDirectory ? Object.entries(item.children || {}) : [];

  const handleSelect = () => {
    if (isDirectory) {
      setIsOpen(!isOpen);
    } else {
      onSelect(item);
      if (onClose) onClose();
    }
  };

  return (
    <div className="select-none">
      <button
        type="button"
        onClick={handleSelect}
        aria-current={isActive ? 'page' : undefined}
        aria-expanded={isDirectory ? isOpen : undefined}
        className={`group flex items-center gap-1.5 py-1.5 px-2 w-full text-left cursor-pointer transition-colors outline-none focus-visible:ring-1 focus-visible:ring-dracula-purple ${
          isActive
            ? 'border-l-2 border-dracula-pink bg-dracula-selection/40 text-dracula-fg font-medium'
            : 'border-l-2 border-transparent text-dracula-fg/80 hover:bg-dracula-selection/25 hover:text-dracula-fg'
        }`}
        style={{ paddingLeft: `${depth * 12 + 8}px` }}
      >
        {isDirectory ? (
          <>
            <motion.span
              initial={false}
              animate={{ rotate: isOpen ? 90 : 0 }}
              transition={{ duration: 0.16 }}
              className="flex items-center shrink-0 text-dracula-comment"
            >
              <ChevronRight size={14} />
            </motion.span>
            <Folder size={14} className="shrink-0 text-dracula-purple/80" />
            <span className="truncate text-[13px] font-medium text-dracula-purple/90">
              {displayName === '~' ? '~' : `${displayName}/`}
            </span>
          </>
        ) : (
          <>
            <FileText
              size={14}
              className={`shrink-0 ml-4 ${isActive ? 'text-dracula-pink' : 'text-dracula-comment group-hover:text-dracula-fg/70'}`}
            />
            <span className="truncate text-[13px]">{displayName}</span>
          </>
        )}
      </button>

      <AnimatePresence initial={false}>
        {isDirectory && isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.16 }}
            className={`overflow-hidden ${depth > 0 ? 'border-l border-dracula-selection/50 ml-4 pl-1' : ''}`}
          >
            {childEntries.map(([childName, child]) => (
              <SidebarItem
                key={childName}
                name={childName}
                item={child}
                depth={depth + 1}
                onSelect={onSelect}
                onClose={onClose}
                selectedItem={selectedItem}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function SidebarTree({ data, onSelect, onClose, selectedItem, lang = 'pt' }) {
  const MIN_WIDTH = 240;
  const MAX_WIDTH = 460;
  const DEFAULT_WIDTH = 290;
  const [sidebarWidth, setSidebarWidth] = useState(DEFAULT_WIDTH);
  const isResizingRef = useRef(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(DEFAULT_WIDTH);

  useEffect(() => {
    const handleMouseMove = (event) => {
      if (!isResizingRef.current) return;
      const delta = event.clientX - startXRef.current;
      const nextWidth = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, startWidthRef.current + delta));
      setSidebarWidth(nextWidth);
    };

    const handleMouseUp = () => {
      if (!isResizingRef.current) return;
      isResizingRef.current = false;
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const handleResizeStart = (event) => {
    isResizingRef.current = true;
    startXRef.current = event.clientX;
    startWidthRef.current = sidebarWidth;
    document.body.style.cursor = 'col-resize';
    document.body.style.userSelect = 'none';
  };

  return (
    <nav
      aria-label={lang === 'pt' ? 'Navegação de arquivos do portfólio' : 'Portfolio file navigation'}
      className="border-r border-dracula-selection/70 flex flex-col font-mono text-sm bg-dracula-darker overflow-hidden h-full transition-colors duration-300 relative w-[275px] max-w-[85vw] lg:w-[var(--sidebar-width)] lg:max-w-none"
      style={{ '--sidebar-width': `${sidebarWidth}px` }}
    >
      <div className="px-5 py-6 border-b border-dracula-selection/70 flex flex-col items-center relative">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden absolute top-3 right-3 p-1.5 text-dracula-comment hover:text-dracula-fg transition-colors"
            aria-label={lang === 'pt' ? 'Fechar barra lateral' : 'Close Sidebar'}
          >
            <X size={17} />
          </button>
        )}
        <ProfileImage
          src="/profile_photo.png"
          alt="Gustavo Saturnino"
          size={68}
        />
        <h2 className="mt-3 text-base font-sans font-semibold text-dracula-fg tracking-tight text-center">
          Gustavo Saturnino
        </h2>
        <p className="text-xs font-mono text-dracula-comment text-center mt-0.5">
          Curious Talker
        </p>
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-3">
        <SidebarItem
          item={data.root}
          name="~"
          onSelect={onSelect}
          onClose={onClose}
          selectedItem={selectedItem}
        />
      </div>

      <footer className="px-4 py-2.5 border-t border-dracula-selection/60 flex items-center justify-end gap-3 text-xs font-mono text-dracula-comment shrink-0">
        <a
          href="https://www.linkedin.com/in/gustavo-saturnino"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-dracula-fg transition-colors"
          aria-label="LinkedIn profile"
        >
          linkedin ↗
        </a>
        <span className="text-dracula-selection" aria-hidden="true">·</span>
        <a
          href="https://github.com/Gussatt"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-dracula-fg transition-colors"
          aria-label="GitHub profile"
        >
          github ↗
        </a>
      </footer>

      <div
        className="hidden lg:block absolute right-0 top-0 h-full w-1 cursor-col-resize bg-transparent hover:bg-dracula-purple/50 transition-colors"
        onMouseDown={handleResizeStart}
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize sidebar"
      />
    </nav>
  );
}
