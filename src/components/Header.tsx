import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, FolderSync, LayoutDashboard, LogOut, Menu, Shield, UserRoundCheck, X } from 'lucide-react';
import { ActiveView, Language } from '../types/hub';
import { UI_COPY } from '../data/translations';
import { AccessRole, getRoleLabel } from '../utils/authAccess';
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
  user: HeaderUser;
  onNavigate: (view: ActiveView) => void;
  onToggleLanguage: () => void;
  onOpenAccess: () => void;
  onOpenDrive: () => void;
  onSignOut: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeView,
  language,
  user,
  onNavigate,
  onToggleLanguage,
  onOpenAccess,
  onOpenDrive,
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
    <header className="no-print sticky top-0 z-40 bg-[#FAFAF8]/95 backdrop-blur-sm border-b border-[#E4E2DC]">
      {/* Strict 3-zone Top Bar Contract */}
      <div className="w-full px-4 sm:px-6 lg:px-10 2xl:px-12 min-h-16 py-2 flex flex-wrap items-center justify-between gap-4">
        {/* Zone 1: Brand mark and wordmark */}
        <button
          type="button"
          onClick={() => handleNav('dashboard')}
          className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-[#141413] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#0F5C5C] transition-colors"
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
                    ? 'text-[#0F5C5C] border-[#0F5C5C]'
                    : 'text-[#5A5851] border-transparent hover:text-[#141413]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Language toggle + compact account menu + mobile drawer */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onToggleLanguage}
            aria-label={language === 'en' ? 'Switch language to Khmer' : 'Switch language to English'}
            className="px-3.5 py-2 text-xs font-medium bg-[#0F5C5C] text-white rounded-md hover:bg-[#0A4646] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copy.langToggle}
          </button>

          <div className="relative" ref={accountRef}>
            <button
              type="button"
              onClick={() => setAccountOpen((prev) => !prev)}
              aria-expanded={accountOpen}
              aria-label={isKm ? 'គណនី' : 'Account menu'}
              className="flex items-center gap-1.5 pl-1 pr-2 py-1 rounded-md border border-[#E4E2DC] bg-white hover:bg-[#F2F1EC] transition-colors cursor-pointer"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <span className="w-6 h-6 rounded-full bg-[#EEF5F5] text-[#0F5C5C] text-xs font-semibold flex items-center justify-center">
                  {initials}
                </span>
              )}
              <span className="hidden sm:inline text-xs font-medium text-[#141413] max-w-[96px] truncate">
                {user.role === 'owner'
                  ? isKm
                    ? 'ម្ចាស់'
                    : 'Owner'
                  : isKm
                    ? 'មើលតែប៉ុណ្ណោះ'
                    : 'Viewer'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#5A5851]" />
            </button>

            {accountOpen && (
              <div className="absolute right-0 mt-2 w-64 bg-white border border-[#E4E2DC] rounded-xl shadow-lg py-2 z-50">
                <div className="px-4 py-2.5 border-b border-[#E4E2DC] space-y-1">
                  <p className="text-xs font-semibold text-[#141413] truncate">
                    {user.displayName || user.email || 'Google User'}
                  </p>
                  {user.email && (
                    <p className="text-[11px] text-[#5A5851] truncate">{user.email}</p>
                  )}
                  <div className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0F5C5C] pt-0.5">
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
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#141413] hover:bg-[#F2F1EC] flex items-center gap-2 cursor-pointer"
                  >
                    <LayoutDashboard className="w-3.5 h-3.5 text-[#0F5C5C]" />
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
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#141413] hover:bg-[#F2F1EC] flex items-center gap-2 cursor-pointer"
                  >
                    <UserRoundCheck className="w-3.5 h-3.5 text-[#0F5C5C]" />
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
                    className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#141413] hover:bg-[#F2F1EC] flex items-center gap-2 cursor-pointer"
                  >
                    <FolderSync className="w-3.5 h-3.5 text-[#0F5C5C]" />
                    <span>{isKm ? 'Google Drive និងការចែករំលែក' : 'Google Drive & Sharing'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    onSignOut();
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-medium text-[#9A4A2E] hover:bg-[#FBF6F0] flex items-center gap-2 cursor-pointer"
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
            className="md:hidden p-2 text-[#141413] hover:bg-[#F2F1EC] rounded-md transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          className="md:hidden border-t border-[#E4E2DC] bg-[#FAFAF8] px-4 py-3 flex flex-col gap-1"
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
                    ? 'bg-[#EEF5F5] text-[#0F5C5C]'
                    : 'text-[#141413] hover:bg-[#F2F1EC]'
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
