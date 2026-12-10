import { useId, type SVGProps } from "react";

// thumbs-down — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ThumbsDownIcon({ size = 32, hue = 73, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-thumbs-down ${className}`}
      style={{ "--h": hue, "--h2": 25, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-thumbs-down{overflow:visible}.ki-thumbs-down *{transform-box:fill-box;transform-origin:center}.ki-thumbs-down [transform]{transform-box:view-box;transform-origin:0 0}.ki-thumbs-down .hand{transform-box:view-box;transform-origin:16px 17px}.ki-thumbs-down:hover .hand,.ki-thumbs-down.ki-on .hand{animation:ki-thumbs-down-hand 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-thumbs-down-hand{0%,100%{transform:none}12%{transform:rotate(-4deg)}38%{transform:rotate(13deg) translate(0px,2px)}56%{transform:rotate(-3deg)}76%{transform:rotate(1deg)}}@media (prefers-reduced-motion:reduce){.ki-thumbs-down *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`c${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.98 0.0595 var(--h2))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.87 0.136 var(--h2))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.68 0.17 var(--h2))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.6 0.1615 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.68 0.14450000000000002 var(--h2))" }}/>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="hand">
      <path d="M23 35c4 3 9 11 10 18 1 6 9 5 10-1l-2-12h9q8 0 6-8l-4-16q-1-6-8-6H29l-6 3Z" fill={`url(#b${uid})`}/>
      <path d="M23 35c4 3 9 11 10 18 1 6 9 5 10-1l-2-12h9q8 0 6-8l-4-16q-1-6-8-6H29l-6 3Z" fill={`url(#s${uid})`}/>
      <path d="M23 35c4 3 9 11 10 18 1 6 9 5 10-1l-2-12h9q8 0 6-8l-4-16q-1-6-8-6H29l-6 3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12 10h6a4 4 0 0 1 4 4v19a4 4 0 0 1 -4 4h-6a4 4 0 0 1 -4 -4v-19a4 4 0 0 1 4 -4Z" fill={`url(#c${uid})`}/>
      <path d="M12 10h6a4 4 0 0 1 4 4v19a4 4 0 0 1 -4 4h-6a4 4 0 0 1 -4 -4v-19a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M12 10h6a4 4 0 0 1 4 4v19a4 4 0 0 1 -4 4h-6a4 4 0 0 1 -4 -4v-19a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M13.2 17a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z" fill={`url(#mr${uid})`}/>
      <path d="M13.2 17a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z" fill={`url(#s${uid})`}/>
      <path d="M13.2 17a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0 -3.6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

