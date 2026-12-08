"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { X, ChevronRight, ChevronDown } from 'lucide-react';
import type { NavItem, NavMenu } from '@/lib/api/types';
import { fetchHeaderMenu, getItemChildren } from './MegaMenu';

interface MobileMenuSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

interface NestedMenuItemProps {
  item: NavItem;
  onClose: () => void;
}

const NestedMenuItem: React.FC<NestedMenuItemProps> = ({ item, onClose }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const children = getItemChildren(item)
    .filter((child) => child.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const href = item.href || '#';

  return (
    <div>
      <div className="flex items-center gap-2 py-1">
        <Link
          href={href}
          onClick={onClose}
          className="min-w-0 flex-1 truncate py-2 text-xs font-bold uppercase tracking-wide text-slate-600 transition-colors hover:text-orange-600"
        >
          {item.label}
        </Link>
        {children.length > 0 && (
          <button
            type="button"
            aria-label={`${isExpanded ? 'Collapse' : 'Expand'} ${item.label}`}
            aria-expanded={isExpanded}
            onClick={() => setIsExpanded((expanded) => !expanded)}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-orange-50 hover:text-orange-600"
          >
            <ChevronDown className={`h-4 w-4 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
          </button>
        )}
      </div>
      {children.length > 0 && (
        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="ml-3 overflow-hidden border-l border-slate-200 pl-3"
            >
              {children.map((child) => (
                <NestedMenuItem
                  key={child._id || `${item.label}-${child.label}`}
                  item={child}
                  onClose={onClose}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

export const MobileMenuSidebar: React.FC<MobileMenuSidebarProps> = ({ isOpen, onClose }) => {
  const [menu, setMenu] = useState<NavMenu | null>(null);
  const [openSection, setOpenSection] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;

    let isMounted = true;
    fetchHeaderMenu().then((headerMenu) => {
      if (isMounted) setMenu(headerMenu);
    });

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onEscape);

    return () => {
      isMounted = false;
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onEscape);
    };
  }, [isOpen, onClose]);

  const menuItems = (menu?.items ?? [])
    .filter((item) => item.isActive)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[130] bg-black/40 backdrop-blur-sm"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed inset-y-0 left-0 z-[140] flex w-[85vw] max-w-sm flex-col justify-between overflow-y-auto rounded-r-[32px] border-r border-slate-200 bg-white shadow-2xl"
          >
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 px-6 py-6">
                <div className="flex flex-col">
                  <h2 className="text-xl font-black italic uppercase tracking-tighter text-slate-900">Tactical Menu</h2>
                  <p className="mt-0.5 text-[10px] font-bold uppercase tracking-widest text-orange-600">Navigation Hub</p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close menu"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-50 text-slate-800 transition-all hover:bg-black hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="divide-y divide-slate-100 px-2 py-3">
                <Link
                  href="/"
                  onClick={onClose}
                  className="flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-black italic uppercase tracking-widest text-slate-900 transition-all hover:bg-slate-50"
                >
                  <div className="h-1.5 w-1.5 rounded-full bg-slate-200" />
                  Home
                </Link>

                {menuItems.map((item) => {
                  const sectionKey = item._id || item.label;
                  const expanded = openSection === sectionKey;
                  const children = getItemChildren(item)
                    .filter((child) => child.isActive)
                    .sort((a, b) => a.sortOrder - b.sortOrder);
                  const allHref = item.href || (item.categoryId ? `/collections/${item.categoryId}` : '#');

                  return (
                    <section key={sectionKey} className="py-1">
                      <button
                        type="button"
                        aria-expanded={expanded}
                        onClick={() => setOpenSection(expanded ? null : sectionKey)}
                        className={`flex w-full items-center justify-between rounded-2xl px-4 py-4 text-left transition-all ${expanded ? 'bg-slate-50' : 'hover:bg-slate-50'}`}
                      >
                        <span className={`flex items-center gap-3 text-sm font-black italic uppercase tracking-widest ${expanded ? 'text-orange-600' : 'text-slate-900'}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${expanded ? 'animate-pulse bg-orange-600' : 'bg-slate-200'}`} />
                          {item.label}
                        </span>
                        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${expanded ? 'rotate-180 text-orange-600' : ''}`} />
                      </button>

                      <AnimatePresence initial={false}>
                        {expanded && (
                          <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            className="overflow-hidden"
                          >
                            <div className="space-y-1 px-7 pb-4 pt-2">
                              <Link
                                href={allHref}
                                onClick={onClose}
                                className="flex items-center justify-between py-2 text-[11px] font-black italic uppercase tracking-[0.2em] text-slate-400 transition-colors hover:text-black"
                              >
                                View All {item.label}
                                <ChevronRight className="h-3 w-3" />
                              </Link>
                              {children.map((child) => (
                                <NestedMenuItem
                                  key={child._id || `${sectionKey}-${child.label}`}
                                  item={child}
                                  onClose={onClose}
                                />
                              ))}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </section>
                  );
                })}

                <div className="space-y-2 pt-4">
                  <Link href="/shop" onClick={onClose} className="flex items-center gap-3 rounded-2xl px-4 py-4 text-sm font-black italic uppercase tracking-widest text-slate-900 transition-all hover:bg-slate-50">
                    <div className="h-1.5 w-1.5 rounded-full bg-black" />
                    Full Armory
                  </Link>
                  <Link href="/request-order-form" onClick={onClose} className="flex items-center gap-3 rounded-2xl bg-orange-50 px-4 py-4 text-sm font-black italic uppercase tracking-widest text-orange-600 transition-all">
                    <div className="h-1.5 w-1.5 rounded-full bg-orange-600" />
                    Custom Request Form
                  </Link>
                  <Link href="/team" onClick={onClose} className="flex items-center gap-3 rounded-2xl px-4 py-4 text-sm font-black italic uppercase tracking-widest text-slate-900 transition-all hover:bg-slate-50">
                    <div className="h-1.5 w-1.5 rounded-full bg-slate-900" />
                    Brand Ambassador
                  </Link>
                </div>
              </div>
            </div>

            <div className="mt-auto bg-slate-50/50 p-8">
              <p className="text-center text-[9px] font-black italic uppercase leading-loose tracking-[0.3em] text-slate-300">
                Athletic Force 1<br />Tactical Support Unit
              </p>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
