interface SafeClickLogoProps {
  size?: number;
  className?: string;
}

export function SafeClickLogo({ size = 28, className = '' }: SafeClickLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient id="safeclick-shield-stroke" x1="6" y1="4" x2="30" y2="33" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#22D3EE" />
          <stop offset="100%" stopColor="#0D9488" />
        </linearGradient>
        <linearGradient id="safeclick-shield-fill" x1="18" y1="4" x2="18" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#14B8A6" stopOpacity="0.24" />
          <stop offset="100%" stopColor="#07111F" stopOpacity="0.6" />
        </linearGradient>
      </defs>
      <path
        d="M18 3.2L6.5 7.7V16.6C6.5 24.1 11.4 30.2 18 32.8C24.6 30.2 29.5 24.1 29.5 16.6V7.7L18 3.2Z"
        fill="url(#safeclick-shield-fill)"
        stroke="url(#safeclick-shield-stroke)"
        strokeWidth="2.1"
        strokeLinejoin="round"
      />
      <path
        d="M14.2 11.8L24.2 17.6L19.1 19.1L21.5 24.1L19.1 25.3L16.7 20.3L13.5 23.4L14.2 11.8Z"
        fill="#E0F2FE"
        stroke="#07111F"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}
