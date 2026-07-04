// NamLoop logo lockup: two-tone infinity loop mark + "NamLoop" wordmark.
// The mark's right loop and "Nam" use currentColor so the logo adapts to the
// light/dark theme; the left loop and "Loop" use the brand red. The wordmark
// inherits the site's Geist font so it blends with surrounding UI.
const RED = "#E0342B";

export default function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 246 64" fill="none" className={className} aria-hidden="true">
      <g strokeWidth={7.5} strokeLinecap="round">
        <path d="M30.74 43.06A13.5 13.5 0 1 1 30.74 20.94" stroke={RED} />
        <path d="M33.26 20.94A13.5 13.5 0 1 1 33.26 43.06" stroke="currentColor" />
      </g>
      <polygon points="38.57,26.32 26.21,27.53 35.27,14.35" fill={RED} />
      <polygon points="25.43,37.68 37.79,36.47 28.73,49.65" fill="currentColor" />
      <text
        x={74}
        y={44}
        fontFamily="var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif"
        fontSize={33}
        fontWeight={800}
        letterSpacing={-1}
      >
        <tspan fill="currentColor">Nam</tspan>
        <tspan fill={RED}>Loop</tspan>
      </text>
    </svg>
  );
}
