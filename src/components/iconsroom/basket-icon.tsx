import { useId, type SVGProps } from "react";

// basket — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function BasketIcon({ size = 32, hue = 35, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-basket ${className}`}
      style={{ "--h": hue, "--h2": 20, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-basket{overflow:visible}.ki-basket *{transform-box:fill-box;transform-origin:center}.ki-basket [transform]{transform-box:view-box;transform-origin:0 0}.ki-basket .handles{transform-box:view-box;transform-origin:32px 27px}.ki-basket:hover .handles,.ki-basket.ki-on .handles{animation:ki-basket-handles 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-basket-handles{0%,100%{transform:none}12%{transform:scale(1,1.02)}40%{transform:scale(1,0.43)}64%{transform:scale(1,0.61)}84%{transform:scale(1,1.05)}}@media (prefers-reduced-motion:reduce){.ki-basket *{animation:none!important}}`}</style>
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
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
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
      <g className="handles">
      <path d="M16.35 29.52L27.35 12.52A2.8 2.8 0 0 0 22.65 9.48L11.65 26.48A2.8 2.8 0 0 0 16.35 29.52Z" fill={`url(#m${uid})`}/>
      <path d="M16.35 29.52L27.35 12.52A2.8 2.8 0 0 0 22.65 9.48L11.65 26.48A2.8 2.8 0 0 0 16.35 29.52Z" fill={`url(#s${uid})`}/>
      <path d="M16.35 29.52L27.35 12.52A2.8 2.8 0 0 0 22.65 9.48L11.65 26.48A2.8 2.8 0 0 0 16.35 29.52Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M52.35 26.48L41.35 9.48A2.8 2.8 0 0 0 36.65 12.52L47.65 29.52A2.8 2.8 0 0 0 52.35 26.48Z" fill={`url(#m${uid})`}/>
      <path d="M52.35 26.48L41.35 9.48A2.8 2.8 0 0 0 36.65 12.52L47.65 29.52A2.8 2.8 0 0 0 52.35 26.48Z" fill={`url(#s${uid})`}/>
      <path d="M52.35 26.48L41.35 9.48A2.8 2.8 0 0 0 36.65 12.52L47.65 29.52A2.8 2.8 0 0 0 52.35 26.48Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M7 27h50l-6 23q-1 4-5 4H18q-4 0-5-4Z" fill={`url(#b${uid})`}/>
      <path d="M7 27h50l-6 23q-1 4-5 4H18q-4 0-5-4Z" fill={`url(#s${uid})`}/>
      <path d="M7 27h50l-6 23q-1 4-5 4H18q-4 0-5-4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M8 23h48a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-48a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3Z" fill={`url(#c${uid})`}/>
      <path d="M8 23h48a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-48a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M8 23h48a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-48a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20 36l2 10m10-10v10m12-10-2 10" fill="none" stroke="#fff9" strokeWidth="3.3" strokeLinejoin="round" strokeLinecap="round"/>
    </svg>
  );
}

