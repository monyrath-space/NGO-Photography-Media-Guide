import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, FolderSync, LayoutDashboard, LogOut, Menu, Moon, Shield, Sun, SunMedium, UserRoundCheck, X } from 'lucide-react';
import { ActiveView, Language } from '../types/hub';
import { UI_COPY } from '../data/translations';
import { AccessRole, getRoleLabel } from '../utils/authAccess';
import { ThemeMode } from '../utils/theme';
import { BrandMark } from './BrandMark';

interface HeaderUser {
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
  role: AccessRole;
}

interface HeaderProps {
  activeView: ActiveView;
  language: Language;
  theme: ThemeMode;
  user: HeaderUser;
  onNavigate: (view: ActiveView) => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onOpenAccess: () => void;
  onOpenDrive: () => void;
  onOpenSkySettings?: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  language,
  theme,
  user,
  onNavigate,
  onToggleLanguage,
  onToggleTheme,
  onOpenAccess,
  onOpenDrive,
  onOpenSkySettings,
  onSignOut,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const copy = UI_COPY[language];
  const isKm = language === 'km';

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: Array<{ id: ActiveView; label: string }> = [
    { id: 'dashboard', label: copy.navProjects },
    { id: 'library', label: copy.navLibrary },
    { id: 'guide', label: copy.navGuide },
    { id: 'ethics', label: copy.navEthics },
  ];

  const handleNav = (id: ActiveView) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  const initials = (user.displayName || user.email || 'U')
    .trim()
    .slice(0, 1)
    .toUpperCase();

  return (
    <header className="no-print sticky top-0 z-40 glass-nav">
      {/* Strict 3-zone Top Bar Contract */}
      <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 min-h-16 py-2 flex flex-wrap items-center justify-between gap-4">
        {/* Zone 1: Brand mark and wordmark */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-[#102B3F] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#167D91] transition-colors"
        >
          <BrandMark className="w-7 h-7 shrink-0" />
          <span>{copy.brand}</span>
        </button>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Primary navigation">
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#167D91] border-[#167D91]'
                    : 'text-[#536773] border-transparent hover:text-[#102B3F]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Theme toggle + Language toggle + compact account menu + mobile drawer */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={
              theme === 'dark'
                ? isKm
                  ? 'ប្ដូរទៅផ្ទៃភ្លឺ'
                  : 'Switch to light mode'
                : isKm
                  ? 'ប្ដូរទៅផ្ទៃងងឹត'
                  : 'Switch to dark mode'
            }
            aria-pressed={theme === 'dark'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="glass-btn w-9 h-9 rounded-lg inline-flex items-center justify-center text-[#18303D] cursor-pointer shrink-0"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-[#E6B85C]" />
            ) : (
              <Moon className="w-4 h-4 text-[#167D91]" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={language === 'en' ? 'Switch language to Khmer' : 'Switch language to English'}
            className="glass-btn-primary px-3.5 py-2 text-xs font-medium bg-[#167D91] text-white rounded-lg hover:bg-[#106374] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.langToggle}
          </button>

          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              aria-expanded={accountOpen}
              aria-label={isKm ? 'គណនី' : 'Account menu'}
              className="glass-btn flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-lg cursor-pointer"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover ring-1 ring-black/10"
                />
              ) : (
                <span className="w-6 h-6 rounded-full bg-[#E6F4F6] text-[#167D91] text-xs font-semibold flex items-center justify-center">
                  {initials}
                </span>
              )}
              <span className="hidden sm:inline text-xs font-medium text-[#18303D] max-w-[96px] truncate">
                {user.role === 'owner'
                  ? isKm
                    ? 'ម្ចាស់'
                    : 'Owner'
                  : isKm
                    ? 'មើលតែប៉ុណ្ណោះ'
                    : 'Viewer'}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-[#536773] transition-transform duration-200 ${
                  accountOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {accountOpen && (
              <div className="animate-menu-in glass-modal absolute right-0 mt-2 w-64 rounded-xl py-2 z-50">
                <div className="px-4 py-2.5 border-b border-[#D4E1E4] space-y-1">
                  <p className="text-xs font-semibold text-[#102B3F] truncate">
                    {user.displayName || user.email || 'Google User'}
                  </p>
                  {user.email && (
                    <p className="text-[11px] text-[#536773] truncate">{user.email}</p>
                  )}
                  <div className="inline-flex items-center gap-1 text-[11px] font-medium text-[#167D91] pt-0.5">
                    <Shield className="w-3 h-3" />
                    <span>{getRoleLabel(user.role, language)}</span>
                  </div>
                </div>

                {user.role === 'owner' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      handleNav('admin');
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#18303D] hover:bg-[#EAF1F2] flex items-center gap-2 cursor-pointer"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-[#167D91]" />
                    <span>{isKm ? 'ផ្ទាំងគ្រប់គ្រងឯកជន' : 'Admin Dashboard'}</span>
                  </button>
                )}

                {user.role === 'owner' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onOpenAccess();
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#18303D] hover:bg-[#EAF1F2] flex items-center gap-2 cursor-pointer"
                  >
                    <UserRoundCheck className="w-3.5 h-3.5 text-[#167D91]" />
                    <span>{isKm ? 'អ្នកប្រើដែលបានចែករំលែក និងសកម្មភាព' : 'Shared Users & Activity'}</span>
                  </button>
                )}

                {user.role === 'owner' && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onOpenDrive();
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#18303D] hover:bg-[#EAF1F2] flex items-center gap-2 cursor-pointer"
                  >
                    <FolderSync className="w-3.5 h-3.5 text-[#167D91]" />
                    <span>{isKm ? 'Google Drive និងការចែករំលែក' : 'Google Drive & Sharing'}</span>
                  </button>
                )}

                {user.role === 'owner' && onOpenSkySettings && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      onOpenSkySettings();
                    }}
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#18303D] hover:bg-[#EAF1F2] flex items-center gap-2 cursor-pointer"
                  >
                    <SunMedium className="w-3.5 h-3.5 text-[#E6B85C]" />
                    <span>{isKm ? 'ការកំណត់ផ្ទៃមេឃ' : 'Living Sky'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    onSignOut();
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#A94438] hover:bg-[#FDF1EF] flex items-center gap-2 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>{isKm ? 'ចាកចេញ' : 'Sign out'}</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden p-2 text-[#18303D] hover:bg-[#EAF1F2] rounded-md transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="animate-fade-in-up md:hidden border-t border-[#D4E1E4] glass-panel border-x-0 border-b-0 px-4 py-3 flex flex-col gap-1"
          aria-label="Mobile navigation"
        >
          {navItems.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full text-left px-3 py-2.5 text-sm font-medium rounded-md transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#E6F4F6] text-[#167D91]'
                    : 'text-[#18303D] hover:bg-[#EAF1F2]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
