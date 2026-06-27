import React from 'react';

interface LogoProps {
  className?: string;
}

export default function Logo({ className = "w-10 h-10" }: LogoProps) {
  return (
    <svg 
      viewBox="0 0 100 100" 
      className={`${className} shrink-0`} 
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Gradients matching the uploaded design */}
        {/* Orange to Deep Orange-Red gradient */}
        <linearGradient id="logoOrange" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFA726" /> {/* Bright orange */}
          <stop offset="60%" stopColor="#FB8C00" /> {/* Deeper orange */}
          <stop offset="100%" stopColor="#E65100" /> {/* Deep orange-red */}
        </linearGradient>
        
        {/* Gray to Slate-Dark gradient */}
        <linearGradient id="logoGray" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A1A1AA" /> {/* Zinc-400 */}
          <stop offset="50%" stopColor="#71717A" /> {/* Zinc-500 */}
          <stop offset="100%" stopColor="#52525B" /> {/* Zinc-600 */}
        </linearGradient>

        {/* Single Interlocking Ribbon Path */}
        <path 
          id="ribbon" 
          d="M 20,24 
             L 26,0 
             L 68,0 
             A 32,32 0 0,1 100,32 
             L 100,50 
             L 76,44 
             L 76,32 
             A 8,8 0 0,0 68,24 
             Z" 
        />
      </defs>

      {/* Clean White Background for the Cutout and Logo Body */}
      <rect width="100" height="100" rx="28" fill="#FFFFFF" />

      {/* 1. Bottom-Left Segment (rotated 180 deg) - Gray */}
      <use href="#ribbon" transform="rotate(180, 50, 50)" fill="url(#logoGray)" />

      {/* 2. Left-Top Segment (rotated 270 deg) - Orange */}
      <use href="#ribbon" transform="rotate(270, 50, 50)" fill="url(#logoOrange)" />

      {/* 3. Top-Right Segment (rotated 0 deg) - Gray */}
      <use href="#ribbon" transform="rotate(0, 50, 50)" fill="url(#logoGray)" />

      {/* 4. Right-Bottom Segment (rotated 90 deg) - Orange */}
      <use href="#ribbon" transform="rotate(90, 50, 50)" fill="url(#logoOrange)" />

      {/* Redraw Bottom-Left Segment (rotated 180) clipped to bottom-right quadrant to make perfect interlocking overlap */}
      <g clipPath="url(#clipBottomRight)">
        <use href="#ribbon" transform="rotate(180, 50, 50)" fill="url(#logoGray)" />
      </g>

      {/* Define the clip path for bottom-right quadrant (x=[50,100], y=[50,100]) */}
      <clipPath id="clipBottomRight">
        <rect x="50" y="50" width="50" height="50" />
      </clipPath>
    </svg>
  );
}
