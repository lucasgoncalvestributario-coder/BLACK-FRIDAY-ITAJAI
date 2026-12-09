import React from 'react';

interface BrandMarkProps {
  compact?: boolean;
  className?: string;
}

export function BrandMark({compact = false, className = ''}: BrandMarkProps) {
  return (
    <img
      src="/logo-opera.png"
      alt="OPERA FORMAÇÃO"
      width={263}
      height={220}
      decoding="async"
      className={`${
        compact ? 'h-10 sm:h-12' : 'h-12 sm:h-14'
      } w-auto object-contain shrink-0 ${className}`}
    />
  );
}

export function WhatsAppIcon({className = 'w-5 h-5'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.031 2C6.508 2 2.031 6.477 2.031 12c0 1.855.505 3.663 1.462 5.236L2 22l4.918-1.448A9.957 9.957 0 0012.031 22c5.523 0 10-4.477 10-10S17.554 2 12.031 2zm5.825 14.184c-.246.693-1.434 1.326-1.992 1.404-.508.071-1.158.101-1.87-.124-.43-.136-.98-.321-1.693-.628-2.976-1.284-4.919-4.294-5.068-4.492-.149-.198-1.21-1.61-1.21-3.071 0-1.461.766-2.18 1.038-2.477.272-.297.594-.371.792-.371.198 0 .396.002.569.01.183.008.428-.069.67.512.246.594.841 2.055.915 2.203.074.149.124.322.025.52-.099.198-.149.322-.297.495-.149.173-.313.387-.446.52-.149.148-.304.31-.131.607.173.297.77 1.27 1.653 2.058 1.136 1.013 2.094 1.327 2.391 1.475.297.149.47.124.644-.074.173-.198.742-.866.941-1.163.198-.297.396-.248.668-.149.272.099 1.733.817 2.03.966.297.149.495.223.569.347.074.124.074.718-.173 1.411z" />
    </svg>
  );
}

export function InstagramIcon({className = 'w-5 h-5'}: {className?: string}) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
    </svg>
  );
}
