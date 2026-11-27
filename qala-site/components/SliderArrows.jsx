// Arrow buttons shared by the sliders (same long-arrow icon as the live theme).
export function LongArrow({ dir = "right" }) {
  return (
    <svg width="42" height="40" viewBox="0 0 42 40" fill="none" aria-hidden="true" style={dir === "left" ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M0 20H39.5675" stroke="currentColor" />
      <path d="M31.2383 29.3713C33.565 24.2506 35.4083 22.1009 40.0008 20.0141C35.3058 17.7032 33.4834 15.5456 31.2383 10.6288" stroke="currentColor" />
    </svg>
  );
}
export function SmallArrow({ dir = "right" }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={dir === "left" ? { transform: "scaleX(-1)" } : undefined}>
      <path d="M3 12h17.5M15 6.5c1.1 2.4 2 3.4 4.2 4.4.4.2.8.4 1.3.6-.5.2-.9.4-1.3.6-2.2 1-3.1 2-4.2 4.4" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
