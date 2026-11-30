import React from 'react';

export function ArrowCircleDownIcon({ className = 'svg-icon' }) {
  return (
    <svg className={className} viewBox="0 0 32 32" width="24" height="24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M16 29.333c7.364 0 13.333-5.97 13.333-13.333s-5.97-13.333-13.333-13.333c-7.364 0-13.333 5.97-13.333 13.333s5.97 13.333 13.333 13.333z"
      />
      <path
        fill="#fff"
        d="M16 20.013c-0.253 0-0.507-0.093-0.707-0.293l-4.707-4.707c-0.387-0.387-0.387-1.027 0-1.413s1.027-0.387 1.413 0l4 4 4-4c0.387-0.387 1.027-0.387 1.413 0s0.387 1.027 0 1.413l-4.707 4.707c-0.2 0.2-0.453 0.293-0.707 0.293z"
      />
    </svg>
  );
}

export function ArrowCircleRightIcon({ circleFill = '#004540', arrowFill = '#FFFFFF' }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">
      <path
        className="circle"
        fill={circleFill}
        d="m22 12c0 5.5-4.5 10-10 10-5.5 0-10-4.5-10-10 0-5.5 4.5-10 10-10 5.5 0 10 4.5 10 10z"
      />
      <path
        className="arrow"
        fill={arrowFill}
        d="m15 12q0 0.3-0.2 0.5l-3.5 3.6c-0.3 0.2-0.8 0.2-1.1 0-0.3-0.3-0.3-0.8 0-1.1l3-3-3-3c-0.3-0.3-0.3-0.8 0-1.1 0.3-0.3 0.8-0.3 1.1 0l3.5 3.6q0.2 0.2 0.2 0.5z"
      />
    </svg>
  );
}

export function SwiperArrowSvg({ rectFill = '#004540' }) {
  return (
    <svg width="54" height="54" viewBox="0 0 54 54" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="54" y="54" width="54" height="54" rx="27" transform="rotate(-180 54 54)" fill={rectFill} />
      <g opacity="0.45">
        <path
          d="M29.3174 21.0595L24.4274 25.9495C23.8499 26.527 23.8499 27.472 24.4274 28.0495L29.3174 32.9395"
          stroke="#FAFAF2"
          strokeWidth="2"
          strokeMiterlimit="10"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}
