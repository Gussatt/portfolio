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
        className={`relative group flex items-center gap-1.5 py-1.5 px-2 w-full text-left cursor-pointer transition-colors outline-none focus-visible:ring-1 focus-visible:ring-dracula-purple ${
          isActive
            ? 'bg-dracula-selection/40 text-dracula-fg font-medium'
            : 'text-dracula-fg/80 hover:bg-dracula-selection/25 hover:text-dracula-fg'
        }`}
        style={{ paddingLeft: `${depth * 12 + 10}px` }}
      >
        {isActive && (
          <motion.span
            layoutId="sidebarActiveIndicator"
            transition={{ type: 'spring', stiffness: 520, damping: 40 }}
            className="absolute left-0 inset-y-0.5 w-[2px] bg-dracula-pink"
          />
        )}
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

export default function SidebarTree({
  data,
  onSelect,
  onClose,
  selectedItem,
  lang = 'pt',
  onLaunchDoom,
  onLaunchIncident,
  activeMode = null,
  onOpenPalette
}) {
  const MIN_WIDTH = 240;
  const MAX_WIDTH = 460;
  const DEFAULT_WIDTH = 285;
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
      className="border-r border-dracula-selection/70 flex flex-col font-mono text-sm bg-dracula-darker overflow-hidden h-full relative w-[275px] max-w-[85vw] lg:w-[var(--sidebar-width)] lg:max-w-none"
      style={{ '--sidebar-width': `${sidebarWidth}px` }}
    >
      <div className="px-4 py-4 border-b border-dracula-selection/70 flex items-center gap-3 relative">
        <ProfileImage
          src="/profile_photo.png"
          alt="Gustavo Saturnino"
          size={46}
        />
        <div className="min-w-0 flex-1 pr-6 lg:pr-0">
          <h2 className="text-[15px] font-display font-semibold text-dracula-fg tracking-tight truncate">
            Gustavo Saturnino
          </h2>
          <p className="text-[11px] font-mono text-dracula-comment truncate">
            Curious Talker
          </p>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="lg:hidden absolute top-3.5 right-3 p-1 text-dracula-comment hover:text-dracula-fg transition-colors"
            aria-label={lang === 'pt' ? 'Fechar barra lateral' : 'Close Sidebar'}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {onOpenPalette && (
        <button
          type="button"
          onClick={() => {
            onOpenPalette();
            if (onClose) onClose();
          }}
          className="px-4 py-2 border-b border-dracula-selection/60 text-xs font-mono text-dracula-comment hover:text-dracula-fg hover:bg-dracula-selection/25 transition-colors flex items-center justify-between cursor-pointer"
        >
          <span>{lang === 'pt' ? 'buscar / ir para...' : 'search / jump...'}</span>
          <span className="text-[10px] text-dracula-purple">Ctrl K</span>
        </button>
      )}

      <div className="flex-1 overflow-y-auto px-2 py-3">
        <SidebarItem
          item={data.root}
          name="~"
          onSelect={onSelect}
          onClose={onClose}
          selectedItem={selectedItem}
        />

        {(onLaunchDoom || onLaunchIncident) && (
          <div className="mt-4 pt-3 border-t border-dracula-selection/50">
            <div className="px-2.5 pb-1 text-[10px] uppercase tracking-widest text-dracula-comment">
              ~/bin
            </div>
            {onLaunchDoom && (
              <button
                type="button"
                onClick={() => {
                  onLaunchDoom();
                  if (onClose) onClose();
                }}
                className={`relative flex items-center gap-2 py-1.5 px-3 w-full text-left text-[13px] cursor-pointer transition-colors ${
                  activeMode === 'doom'
                    ? 'bg-dracula-selection/40 text-dracula-fg font-medium'
                    : 'text-dracula-fg/75 hover:bg-dracula-selection/25 hover:text-dracula-fg'
                }`}
              >
                {activeMode === 'doom' && (
                  <motion.span
                    layoutId="sidebarActiveIndicator"
                    transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                    className="absolute left-0 inset-y-0.5 w-[2px] bg-dracula-green"
                  />
                )}
                <span className="text-dracula-green text-xs">$</span>
                <span>doom</span>
              </button>
            )}
            {onLaunchIncident && (
              <button
                type="button"
                onClick={() => {
                  onLaunchIncident();
                  if (onClose) onClose();
                }}
                className={`relative flex items-center gap-2 py-1.5 px-3 w-full text-left text-[13px] cursor-pointer transition-colors ${
                  activeMode === 'incident'
                    ? 'bg-dracula-selection/40 text-dracula-fg font-medium'
                    : 'text-dracula-fg/75 hover:bg-dracula-selection/25 hover:text-dracula-fg'
                }`}
              >
                {activeMode === 'incident' && (
                  <motion.span
                    layoutId="sidebarActiveIndicator"
                    transition={{ type: 'spring', stiffness: 520, damping: 40 }}
                    className="absolute left-0 inset-y-0.5 w-[2px] bg-dracula-orange"
                  />
                )}
                <span className="text-dracula-orange text-xs">$</span>
                <span>incident</span>
              </button>
            )}
          </div>
        )}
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
