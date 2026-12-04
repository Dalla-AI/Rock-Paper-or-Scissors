import React from 'react';
import { Choice } from '../types/game';

interface HandArtworkProps {
  choice: Choice | 'ready';
  mirrored?: boolean;
  className?: string;
  accent?: 'neutral' | 'win' | 'loss' | 'tie';
}

export const HandArtwork: React.FC<HandArtworkProps> = ({
  choice,
  mirrored = false,
  className = 'w-20 h-20',
  accent = 'neutral',
}) => {
  const strokeColor =
    accent === 'win'
      ? '#047857'
      : accent === 'loss'
        ? '#BE123C'
        : accent === 'tie'
          ? '#B45309'
          : '#111827';

  const fillColor =
    accent === 'win'
      ? '#ECFDF5'
      : accent === 'loss'
        ? '#FFF1F2'
        : accent === 'tie'
          ? '#FFFBEB'
          : '#F8FAFC';

  const innerShade =
    accent === 'win'
      ? '#A7F3D0'
      : accent === 'loss'
        ? '#FECDD3'
        : accent === 'tie'
          ? '#FDE68A'
          : '#E2E8F0';

  const transformClass = mirrored ? 'scale-x-[-1]' : '';

  if (choice === 'rock' || choice === 'ready') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${className} ${transformClass} transition-transform duration-200`}
        aria-hidden="true"
      >
        {/* Palm / Fist Base */}
        <path
          d="M22 44C22 33.5 30.5 25 41 25H59C68.9 25 77 33.1 77 43V56C77 69.8 65.8 81 52 81H42C30.9 81 22 72.1 22 61V44Z"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinejoin="round"
        />
        {/* Knuckle ridge shadow */}
        <path
          d="M28 63C32 71 41 75 51 75C62 75 70 68 72 58"
          stroke={innerShade}
          strokeWidth="4"
          strokeLinecap="round"
        />
        {/* Folded Fingers (4 distinct knuckles) */}
        <rect
          x="26"
          y="23"
          width="12"
          height="21"
          rx="6"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="3"
        />
        <rect
          x="38"
          y="20"
          width="12.5"
          height="24"
          rx="6.25"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="3"
        />
        <rect
          x="50.5"
          y="22"
          width="12"
          height="22"
          rx="6"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="3"
        />
        <rect
          x="62.5"
          y="27"
          width="11"
          height="18"
          rx="5.5"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="3"
        />
        {/* Crossed Thumb */}
        <path
          d="M24 49C24 44.6 27.6 41 32 41H49C53.4 41 57 44.6 57 49C57 53.4 53.4 57 49 57H32C27.6 57 24 53.4 24 49Z"
          fill={innerShade}
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (choice === 'paper') {
    return (
      <svg
        viewBox="0 0 96 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${className} ${transformClass} transition-transform duration-200`}
        aria-hidden="true"
      >
        {/* Palm */}
        <path
          d="M26 48V63C26 74.6 35.4 84 47 84H53C64.6 84 74 74.6 74 63V45"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Index finger */}
        <path
          d="M31 48V22C31 18.7 33.7 16 37 16C40.3 16 43 18.7 43 22V45"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Middle finger */}
        <path
          d="M43 45V16C43 12.7 45.7 10 49 10C52.3 10 55 12.7 55 16V45"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Ring finger */}
        <path
          d="M55 45V19C55 15.7 57.7 13 61 13C64.3 13 67 15.7 67 19V47"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Pinky finger */}
        <path
          d="M67 48V29C67 26.2 69.2 24 72 24C74.8 24 77 26.2 77 29V55C77 69 68 80 55 83"
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Thumb */}
        <path
          d="M26 57L17.5 47.5C15.3 45 15.6 41.2 18.1 39C20.6 36.8 24.4 37.1 26.6 39.6L34 48"
          fill={innerShade}
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Inner palm crease */}
        <path
          d="M38 61C44 57 54 57 62 62"
          stroke={innerShade}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Scissors
  return (
    <svg
      viewBox="0 0 96 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`${className} ${transformClass} transition-transform duration-200`}
      aria-hidden="true"
    >
      {/* Index Finger (tilted left) */}
      <path
        d="M39 48L27.5 21.5C26.2 18.5 27.6 15 30.6 13.7C33.6 12.4 37.1 13.8 38.4 16.8L48.5 42"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Middle Finger (tilted right) */}
      <path
        d="M49 44L57 17.5C57.9 14.3 61.3 12.5 64.5 13.5C67.7 14.4 69.5 17.8 68.5 21L60 49"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Palm body */}
      <path
        d="M26 54C26 46 32.5 41 40 41H57C66.9 41 75 49.1 75 59V62C75 74.2 65.2 84 53 84H45C34.5 84 26 75.5 26 65V54Z"
        fill={fillColor}
        stroke={strokeColor}
        strokeWidth="3.2"
        strokeLinejoin="round"
      />
      {/* Folded ring & pinky knuckles */}
      <rect
        x="53"
        y="43"
        width="10.5"
        height="17"
        rx="5.25"
        fill={innerShade}
        stroke={strokeColor}
        strokeWidth="2.8"
      />
      <rect
        x="63.5"
        y="47"
        width="10"
        height="15"
        rx="5"
        fill={innerShade}
        stroke={strokeColor}
        strokeWidth="2.8"
      />
      {/* Thumb */}
      <path
        d="M27 56C27 51.6 30.6 48 35 48H47C51.4 48 55 51.6 55 56C55 60.4 51.4 64 47 64H35C30.6 64 27 60.4 27 56Z"
        fill={innerShade}
        stroke={strokeColor}
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
};
