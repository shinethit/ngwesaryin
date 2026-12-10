import { useId, type SVGProps } from "react";

// settings — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SettingsIcon({ size = 32, hue = 280, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-settings ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-settings{overflow:visible}.ki-settings *{transform-box:fill-box;transform-origin:center}.ki-settings [transform]{transform-box:view-box;transform-origin:0 0}.ki-settings:hover .gr,.ki-settings.ki-on .gr{animation:ki-settings-turn 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-settings:hover .hb,.ki-settings.ki-on .hb{animation:ki-settings-hub 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-settings-turn{0%{transform:none}14%{transform:rotate(-14deg)}66%{transform:rotate(102deg)}82%{transform:rotate(86deg)}100%{transform:rotate(90deg)}}@keyframes ki-settings-hub{0%,100%{transform:none}14%{transform:scale(1.2)}40%{transform:scale(.8)}66%{transform:scale(1.08)}}@media (prefers-reduced-motion:reduce){.ki-settings *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
      </radialGradient>
      <radialGradient id={`s${uid}`} cx=".3" cy=".17" r=".42">
      <stop offset="0" stopColor="#fff" stopOpacity=".75"/>
      <stop offset=".6" stopColor="#fff" stopOpacity=".12"/>
      <stop offset="1" stopColor="#fff" stopOpacity="0"/>
      </radialGradient>
      <linearGradient id={`r${uid}`} x1=".15" y1="0" x2=".85" y2="1">
      <stop offset="0" stopColor="#fff" stopOpacity=".95"/>
      <stop offset=".38" stopColor="#fff" stopOpacity="0"/>
      <stop offset=".8" stopColor="#000" stopOpacity="0"/>
      <stop offset="1" stopColor="#000" stopOpacity=".16"/>
      </linearGradient>
      <radialGradient id={`sh${uid}`}>
      <stop offset="0" stopColor="#000" stopOpacity=".22"/>
      <stop offset="1" stopColor="#000" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id={`sk${uid}`}>
      <stop offset="0" stopColor="#000" stopOpacity=".42"/>
      <stop offset=".6" stopColor="#000" stopOpacity=".12"/>
      <stop offset="1" stopColor="#000" stopOpacity="0"/>
      </radialGradient>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="20" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="10.54" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="gr">
      <path d="M34.55 5.13L39.55 6.12L41.43 13.36L44.69 15.54L52.1 14.51L54.93 18.74L51.14 25.19L51.9 29.04L57.87 33.55L56.88 38.55L49.64 40.43L47.46 43.69L48.49 51.1L44.26 53.93L37.81 50.14L33.96 50.9L29.45 56.87L24.45 55.88L22.57 48.64L19.31 46.46L11.9 47.49L9.07 43.26L12.86 36.81L12.1 32.96L6.13 28.45L7.12 23.45L14.36 21.57L16.54 18.31L15.51 10.9L19.74 8.07L26.19 11.86L30.04 11.1Z M23 31a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z" fill={`url(#b${uid})`} stroke={`url(#b${uid})`} strokeWidth="3" strokeLinejoin="round" fillRule="evenodd"/>
      <path d="M34.55 5.13L39.55 6.12L41.43 13.36L44.69 15.54L52.1 14.51L54.93 18.74L51.14 25.19L51.9 29.04L57.87 33.55L56.88 38.55L49.64 40.43L47.46 43.69L48.49 51.1L44.26 53.93L37.81 50.14L33.96 50.9L29.45 56.87L24.45 55.88L22.57 48.64L19.31 46.46L11.9 47.49L9.07 43.26L12.86 36.81L12.1 32.96L6.13 28.45L7.12 23.45L14.36 21.57L16.54 18.31L15.51 10.9L19.74 8.07L26.19 11.86L30.04 11.1Z M23 31a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z" fill={`url(#s${uid})`} fillRule="evenodd"/>
      <path d="M34.55 5.13L39.55 6.12L41.43 13.36L44.69 15.54L52.1 14.51L54.93 18.74L51.14 25.19L51.9 29.04L57.87 33.55L56.88 38.55L49.64 40.43L47.46 43.69L48.49 51.1L44.26 53.93L37.81 50.14L33.96 50.9L29.45 56.87L24.45 55.88L22.57 48.64L19.31 46.46L11.9 47.49L9.07 43.26L12.86 36.81L12.1 32.96L6.13 28.45L7.12 23.45L14.36 21.57L16.54 18.31L15.51 10.9L19.74 8.07L26.19 11.86L30.04 11.1Z" stroke={`url(#r${uid})`} strokeWidth="1" strokeLinejoin="round"/>
      </g>
      <g className="hb">
      <path d="M26.5 31a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" fill={`url(#mr${uid})`}/>
      <path d="M26.5 31a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" fill={`url(#s${uid})`}/>
      <path d="M26.5 31a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

