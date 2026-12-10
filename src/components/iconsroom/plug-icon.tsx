import { useId, type SVGProps } from "react";

// plug — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PlugIcon({ size = 32, hue = 75, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-plug ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-plug{overflow:visible}.ki-plug *{transform-box:fill-box;transform-origin:center}.ki-plug [transform]{transform-box:view-box;transform-origin:0 0}.ki-plug:hover .plug,.ki-plug.ki-on .plug{animation:ki-plug-plug 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-plug-plug{0%,100%{transform:none}12%{transform:translate(0px,0.8px)}38%{transform:translate(0px,-5px)}58%{transform:translate(0px,-4.2px)}78%{transform:translate(0px,0.45px)}}@media (prefers-reduced-motion:reduce){.ki-plug *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`d${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.82 0.0595 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.66 0.136 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.48 0.17 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.4 0.1615 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.48 0.14450000000000002 var(--h))" }}/>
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
      <path d="M32 38v8q0 9-9 9h-7" fill="none" stroke="#444956" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="plug">
      <path d="M21.4 9L21.4 24A2.6 2.6 0 0 0 26.6 24L26.6 9A2.6 2.6 0 0 0 21.4 9Z" fill={`url(#m${uid})`}/>
      <path d="M21.4 9L21.4 24A2.6 2.6 0 0 0 26.6 24L26.6 9A2.6 2.6 0 0 0 21.4 9Z" fill={`url(#s${uid})`}/>
      <path d="M21.4 9L21.4 24A2.6 2.6 0 0 0 26.6 24L26.6 9A2.6 2.6 0 0 0 21.4 9Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M37.4 9L37.4 24A2.6 2.6 0 0 0 42.6 24L42.6 9A2.6 2.6 0 0 0 37.4 9Z" fill={`url(#m${uid})`}/>
      <path d="M37.4 9L37.4 24A2.6 2.6 0 0 0 42.6 24L42.6 9A2.6 2.6 0 0 0 37.4 9Z" fill={`url(#s${uid})`}/>
      <path d="M37.4 9L37.4 24A2.6 2.6 0 0 0 42.6 24L42.6 9A2.6 2.6 0 0 0 37.4 9Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16 22h32v8c0 17-32 17-32 0Z" fill={`url(#b${uid})`}/>
      <path d="M16 22h32v8c0 17-32 17-32 0Z" fill={`url(#s${uid})`}/>
      <path d="M16 22h32v8c0 17-32 17-32 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17 21h30a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-30a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#d${uid})`}/>
      <path d="M17 21h30a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-30a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M17 21h30a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-30a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

