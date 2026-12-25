interface SteerLogoProps {
  className?: string;
}

export function SteerLogo({ className = 'w-7 h-7' }: SteerLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Spokes */}
      <g strokeWidth="3.6" strokeLinecap="round">
        <line x1="32" y1="24" x2="32" y2="5" stroke="#2F6FDE" />
        <line x1="38.93" y1="28" x2="55.38" y2="18.5" stroke="#2F6FDE" />

        <line x1="38.93" y1="36" x2="55.38" y2="45.5" stroke="#1E9E6A" />
        <line x1="32" y1="40" x2="32" y2="59" stroke="#1E9E6A" />

        <line x1="25.07" y1="36" x2="8.62" y2="45.5" stroke="#E0782B" />
        <line x1="25.07" y1="28" x2="8.62" y2="18.5" stroke="#E0782B" />
      </g>

      {/* Handle knobs */}
      <circle cx="32" cy="4.5" r="2.6" fill="#2F6FDE" />
      <circle cx="55.82" cy="18.25" r="2.6" fill="#2F6FDE" />
      <circle cx="55.82" cy="45.75" r="2.6" fill="#1E9E6A" />
      <circle cx="32" cy="59.5" r="2.6" fill="#1E9E6A" />
      <circle cx="8.18" cy="45.75" r="2.6" fill="#E0782B" />
      <circle cx="8.18" cy="18.25" r="2.6" fill="#E0782B" />

      {/* Tri-color wheel rim */}
      <path
        d="M 32 13 A 19 19 0 0 1 48.45 41.5"
        stroke="#2F6FDE"
        strokeWidth="5.6"
        strokeLinecap="butt"
      />
      <path
        d="M 48.45 41.5 A 19 19 0 0 1 15.55 41.5"
        stroke="#1E9E6A"
        strokeWidth="5.6"
        strokeLinecap="butt"
      />
      <path
        d="M 15.55 41.5 A 19 19 0 0 1 32 13"
        stroke="#E0782B"
        strokeWidth="5.6"
        strokeLinecap="butt"
      />

      {/* Center hub */}
      <circle cx="32" cy="32" r="7.5" fill="#FFFFFF" stroke="#14213D" strokeWidth="3" />
      <circle cx="32" cy="32" r="2.8" fill="#14213D" />
    </svg>
  );
}
