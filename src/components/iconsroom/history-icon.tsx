import { useId, type SVGProps } from "react";

// history — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function HistoryIcon({ size = 32, hue = 258, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-history ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-history{overflow:visible}.ki-history *{transform-box:fill-box;transform-origin:center}.ki-history [transform]{transform-box:view-box;transform-origin:0 0}.ki-history .rim{transform-box:view-box;transform-origin:33px 32px}.ki-history:hover .rim,.ki-history.ki-on .rim{animation:ki-history-rim 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-history-rim{0%,100%{transform:none}12%{transform:rotate(5.7deg)}36%{transform:rotate(-38deg)}54%{transform:rotate(-25.84deg)}74%{transform:rotate(4.56deg)}88%{transform:rotate(-1.52deg)}}@media (prefers-reduced-motion:reduce){.ki-history *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
      </radialGradient>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <linearGradient id={`bu${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.95 .08 var(--h))" }}/>
      <stop offset=".5" style={{ stopColor: "oklch(.8 .16 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.58 .18 var(--h))" }}/>
      </linearGradient>
      <linearGradient id={`du${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.78 .15 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.48 .17 var(--h))" }}/>
      </linearGradient>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <path d="M16 33a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z" fill={`url(#p${uid})`}/>
      <path d="M16 33a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z" fill={`url(#s${uid})`}/>
      <path d="M16 33a18 18 0 1 0 36 0a18 18 0 1 0 -36 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M36 33L36 21A2 2 0 0 0 32 21L32 33A2 2 0 0 0 36 33Z" fill={`url(#q${uid})`}/>
      <path d="M36 33L36 21A2 2 0 0 0 32 21L32 33A2 2 0 0 0 36 33Z" fill={`url(#s${uid})`}/>
      <path d="M36 33L36 21A2 2 0 0 0 32 21L32 33A2 2 0 0 0 36 33Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M33.3 34.87L41.3 37.87A2 2 0 0 0 42.7 34.13L34.7 31.13A2 2 0 0 0 33.3 34.87Z" fill={`url(#q${uid})`}/>
      <path d="M33.3 34.87L41.3 37.87A2 2 0 0 0 42.7 34.13L34.7 31.13A2 2 0 0 0 33.3 34.87Z" fill={`url(#s${uid})`}/>
      <path d="M33.3 34.87L41.3 37.87A2 2 0 0 0 42.7 34.13L34.7 31.13A2 2 0 0 0 33.3 34.87Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="rim">
      <path d="M11 26a23 23 0 1 1 2 21M8 17l2 12 12-3" fill="none" stroke={`url(#du${uid})`} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M11 26a23 23 0 1 1 2 21M8 17l2 12 12-3" fill="none" stroke={`url(#bu${uid})`} strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

