import { useId, type SVGProps } from "react";

// bicycle — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function BicycleIcon({ size = 32, hue = 173, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-bicycle ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-bicycle{overflow:visible}.ki-bicycle *{transform-box:fill-box;transform-origin:center}.ki-bicycle [transform]{transform-box:view-box;transform-origin:0 0}.ki-bicycle .crank{transform-box:view-box;transform-origin:33px 43px}.ki-bicycle:hover .crank,.ki-bicycle.ki-on .crank{animation:ki-bicycle-crank 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-bicycle-crank{0%,100%{transform:none}10%{transform:rotate(-15deg)}38%{transform:rotate(165deg)}70%{transform:rotate(335deg)}88%{transform:rotate(365deg)}100%{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.ki-bicycle *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
      </radialGradient>
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
      </linearGradient>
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
      <path d="M5 43a10 10 0 1 0 20 0a10 10 0 1 0-20 0Z" fill="none" stroke="#394354" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M15 34v18m-9-9h18" fill="none" stroke="#a1acbb" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M39 43a10 10 0 1 0 20 0a10 10 0 1 0-20 0Z" fill="none" stroke="#394354" strokeWidth="3.6" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M49 34v18m-9-9h18" fill="none" stroke="#a1acbb" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M15 43l10-19 8 19H15l24-17 10 17-9-27" fill="none" stroke={`url(#du${uid})`} strokeWidth="4.8" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M15 43l10-19 8 19H15l24-17 10 17-9-27" fill="none" stroke={`url(#bu${uid})`} strokeWidth="3.3" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M19 24L28 24A2 2 0 0 0 28 20L19 20A2 2 0 0 0 19 24Z" fill={`url(#q${uid})`}/>
      <path d="M19 24L28 24A2 2 0 0 0 28 20L19 20A2 2 0 0 0 19 24Z" fill={`url(#s${uid})`}/>
      <path d="M19 24L28 24A2 2 0 0 0 28 20L19 20A2 2 0 0 0 19 24Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38 16.8L45 16.8A1.8 1.8 0 0 0 45 13.2L38 13.2A1.8 1.8 0 0 0 38 16.8Z" fill={`url(#q${uid})`}/>
      <path d="M38 16.8L45 16.8A1.8 1.8 0 0 0 45 13.2L38 13.2A1.8 1.8 0 0 0 38 16.8Z" fill={`url(#s${uid})`}/>
      <path d="M38 16.8L45 16.8A1.8 1.8 0 0 0 45 13.2L38 13.2A1.8 1.8 0 0 0 38 16.8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="crank">
      <path d="M27.73 40.27L35.73 48.27A1.8 1.8 0 0 0 38.27 45.73L30.27 37.73A1.8 1.8 0 0 0 27.73 40.27Z" fill={`url(#m${uid})`}/>
      <path d="M27.73 40.27L35.73 48.27A1.8 1.8 0 0 0 38.27 45.73L30.27 37.73A1.8 1.8 0 0 0 27.73 40.27Z" fill={`url(#s${uid})`}/>
      <path d="M27.73 40.27L35.73 48.27A1.8 1.8 0 0 0 38.27 45.73L30.27 37.73A1.8 1.8 0 0 0 27.73 40.27Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M35 48.4L40 48.4A1.4 1.4 0 0 0 40 45.6L35 45.6A1.4 1.4 0 0 0 35 48.4Z" fill={`url(#q${uid})`}/>
      <path d="M35 48.4L40 48.4A1.4 1.4 0 0 0 40 45.6L35 45.6A1.4 1.4 0 0 0 35 48.4Z" fill={`url(#s${uid})`}/>
      <path d="M35 48.4L40 48.4A1.4 1.4 0 0 0 40 45.6L35 45.6A1.4 1.4 0 0 0 35 48.4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

