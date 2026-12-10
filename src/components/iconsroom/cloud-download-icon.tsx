import { useId, type SVGProps } from "react";

// cloud-download — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CloudDownloadIcon({ size = 32, hue = 237, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-cloud-download ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-cloud-download{overflow:visible}.ki-cloud-download *{transform-box:fill-box;transform-origin:center}.ki-cloud-download [transform]{transform-box:view-box;transform-origin:0 0}.ki-cloud-download:hover .arrow,.ki-cloud-download.ki-on .arrow{animation:ki-cloud-download-arrow 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-cloud-download-arrow{0%,100%{transform:none}12%{transform:translate(0px,-0.8px)}38%{transform:translate(0px,5px)}58%{transform:translate(0px,4.2px)}78%{transform:translate(0px,-0.45px)}}@media (prefers-reduced-motion:reduce){.ki-cloud-download *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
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
      <path d="M16 41C1 40 4 22 17 22 20 5 44 5 47 21c15-2 18 18 4 20Z" fill={`url(#w${uid})`}/>
      <path d="M16 41C1 40 4 22 17 22 20 5 44 5 47 21c15-2 18 18 4 20Z" fill={`url(#s${uid})`}/>
      <path d="M16 41C1 40 4 22 17 22 20 5 44 5 47 21c15-2 18 18 4 20Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="arrow">
      <path d="M32 31v20M24 43l8 9 8-9" fill="none" stroke={`url(#du${uid})`} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M32 31v20M24 43l8 9 8-9" fill="none" stroke={`url(#bu${uid})`} strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

