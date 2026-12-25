import React from 'react';

interface BrandMarkProps {
  className?: string;
}

/**
 * Viewfinder + clean water ripple emblem for NGO Photography and Media Guide.
 * Uses Primary Deep Navy (#102B3F), Ocean Blue (#167D91), and Secondary Teal (#45B6A8).
 */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'w-8 h-8' }) => (
  <svg
    viewBox="0 0 36 36"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="brandMarkBg" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#102B3F" />
        <stop offset="65%" stopColor="#167D91" />
        <stop offset="100%" stopColor="#45B6A8" />
      </linearGradient>
    </defs>
    <rect width="36" height="36" rx="9" fill="url(#brandMarkBg)" />
    <path
      d="M9.5 14V11.5C9.5 10.3954 10.3954 9.5 11.5 9.5H14"
      stroke="#F4F7F5"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M22 9.5H24.5C25.6046 9.5 26.5 10.3954 26.5 11.5V14"
      stroke="#F4F7F5"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M26.5 22V24.5C26.5 25.6046 25.6046 26.5 24.5 26.5H22"
      stroke="#F4F7F5"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <path
      d="M14 26.5H11.5C10.3954 26.5 9.5 25.6046 9.5 24.5V22"
      stroke="#F4F7F5"
      strokeWidth="1.9"
      strokeLinecap="round"
    />
    <circle cx="18" cy="18" r="5" stroke="#F4F7F5" strokeWidth="1.9" />
    <circle cx="18" cy="18" r="2" fill="#E6B85C" />
  </svg>
);
