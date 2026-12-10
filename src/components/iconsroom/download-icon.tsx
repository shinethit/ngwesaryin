import { useId, type SVGProps } from "react";

// download — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function DownloadIcon({ size = 32, hue = 258, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-download ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-download{overflow:visible}.ki-download *{transform-box:fill-box;transform-origin:center}.ki-download [transform]{transform-box:view-box;transform-origin:0 0}.ki-download .tr{transform-origin:50% 100%}.ki-download:hover .ar,.ki-download.ki-on .ar{animation:ki-download-dl 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-download:hover .tr,.ki-download.ki-on .tr{animation:ki-download-tr 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-download-dl{0%,100%{transform:none;opacity:1}12%{transform:translateY(-5px) scale(.96,1.05)}34%{transform:translateY(12px) scale(.9,1.14);opacity:1}42%{transform:translateY(16px) scale(.9,1.1);opacity:0}43%{transform:translateY(-24px);opacity:0}70%{transform:translateY(2px) scale(1.04,.95);opacity:1}84%{transform:translateY(-1px)}}@keyframes ki-download-tr{0%,34%,100%{transform:none}42%{transform:scale(1.08,.8)}56%{transform:scale(.97,1.06)}70%{transform:scale(1.02,.97)}}@media (prefers-reduced-motion:reduce){.ki-download *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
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
      <ellipse cx="33.5" cy="59" rx="25" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.64" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="ar">
      <path d="M32 5h0a4.5 4.5 0 0 1 4.5 4.5v17a4.5 4.5 0 0 1 -4.5 4.5h0a4.5 4.5 0 0 1 -4.5 -4.5v-17a4.5 4.5 0 0 1 4.5 -4.5Z" fill={`url(#b${uid})`}/>
      <path d="M32 5h0a4.5 4.5 0 0 1 4.5 4.5v17a4.5 4.5 0 0 1 -4.5 4.5h0a4.5 4.5 0 0 1 -4.5 -4.5v-17a4.5 4.5 0 0 1 4.5 -4.5Z" fill={`url(#s${uid})`}/>
      <path d="M32 5h0a4.5 4.5 0 0 1 4.5 4.5v17a4.5 4.5 0 0 1 -4.5 4.5h0a4.5 4.5 0 0 1 -4.5 -4.5v-17a4.5 4.5 0 0 1 4.5 -4.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16.8 25.8a3.2 3.2 0 0 1 4.5 0L32 36.5l10.7-10.7a3.2 3.2 0 0 1 4.5 4.5L34.3 43.2a3.2 3.2 0 0 1-4.6 0L16.8 30.3a3.2 3.2 0 0 1 0-4.5z" fill={`url(#b${uid})`}/>
      <path d="M16.8 25.8a3.2 3.2 0 0 1 4.5 0L32 36.5l10.7-10.7a3.2 3.2 0 0 1 4.5 4.5L34.3 43.2a3.2 3.2 0 0 1-4.6 0L16.8 30.3a3.2 3.2 0 0 1 0-4.5z" fill={`url(#s${uid})`}/>
      <path d="M16.8 25.8a3.2 3.2 0 0 1 4.5 0L32 36.5l10.7-10.7a3.2 3.2 0 0 1 4.5 4.5L34.3 43.2a3.2 3.2 0 0 1-4.6 0L16.8 30.3a3.2 3.2 0 0 1 0-4.5z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31.1 11A1.1 4 0 1 0 28.9 11A1.1 4 0 1 0 31.1 11Z" fill="#fff" opacity="0.8"/>
      </g>
      <g className="tr">
      <path d="M8 41a3 3 0 0 1 6 0v5.5a3.5 3.5 0 0 0 3.5 3.5h29a3.5 3.5 0 0 0 3.5-3.5V41a3 3 0 0 1 6 0v6a10 10 0 0 1-10 10H18A10 10 0 0 1 8 47z" fill={`url(#w${uid})`}/>
      <path d="M8 41a3 3 0 0 1 6 0v5.5a3.5 3.5 0 0 0 3.5 3.5h29a3.5 3.5 0 0 0 3.5-3.5V41a3 3 0 0 1 6 0v6a10 10 0 0 1-10 10H18A10 10 0 0 1 8 47z" fill={`url(#s${uid})`}/>
      <path d="M8 41a3 3 0 0 1 6 0v5.5a3.5 3.5 0 0 0 3.5 3.5h29a3.5 3.5 0 0 0 3.5-3.5V41a3 3 0 0 1 6 0v6a10 10 0 0 1-10 10H18A10 10 0 0 1 8 47z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

