import { useId, type SVGProps } from "react";

// contacts — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ContactsIcon({ size = 32, hue = 34, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-contacts ${className}`}
      style={{ "--h": hue, "--h2": 172, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-contacts{overflow:visible}.ki-contacts *{transform-box:fill-box;transform-origin:center}.ki-contacts [transform]{transform-box:view-box;transform-origin:0 0}.ki-contacts .cover{transform-box:view-box;transform-origin:11px 32px}.ki-contacts:hover .cover,.ki-contacts.ki-on .cover{animation:ki-contacts-cover 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-contacts-cover{0%,100%{transform:none}12%{transform:scale(1.02,1)}40%{transform:scale(0.57,1) rotate(-2deg)}61%{transform:scale(0.66,1)}82%{transform:scale(1.02,1)}}@media (prefers-reduced-motion:reduce){.ki-contacts *{animation:none!important}}`}</style>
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
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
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
      <path d="M17 7h26a5 5 0 0 1 5 5v39a5 5 0 0 1 -5 5h-26a5 5 0 0 1 -5 -5v-39a5 5 0 0 1 5 -5Z" fill={`url(#p${uid})`}/>
      <path d="M17 7h26a5 5 0 0 1 5 5v39a5 5 0 0 1 -5 5h-26a5 5 0 0 1 -5 -5v-39a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M17 7h26a5 5 0 0 1 5 5v39a5 5 0 0 1 -5 5h-26a5 5 0 0 1 -5 -5v-39a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M48 14h3a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-6a2 2 0 0 1 2 -2Z" fill={`url(#c${uid})`}/>
      <path d="M48 14h3a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-6a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M48 14h3a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-6a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M48 27h3a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-6a2 2 0 0 1 2 -2Z" fill={`url(#b${uid})`}/>
      <path d="M48 27h3a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-6a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M48 27h3a2 2 0 0 1 2 2v6a2 2 0 0 1 -2 2h-3a2 2 0 0 1 -2 -2v-6a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="cover">
      <path d="M15 7h27a5 5 0 0 1 5 5v37a5 5 0 0 1 -5 5h-27a5 5 0 0 1 -5 -5v-37a5 5 0 0 1 5 -5Z" fill={`url(#b${uid})`}/>
      <path d="M15 7h27a5 5 0 0 1 5 5v37a5 5 0 0 1 -5 5h-27a5 5 0 0 1 -5 -5v-37a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M15 7h27a5 5 0 0 1 5 5v37a5 5 0 0 1 -5 5h-27a5 5 0 0 1 -5 -5v-37a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23.4 25a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0 -11.2 0Z" fill={`url(#w${uid})`}/>
      <path d="M23.4 25a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0 -11.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M23.4 25a5.6 5.6 0 1 0 11.2 0a5.6 5.6 0 1 0 -11.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19.76 40.12q0-8.68 9.239999999999998-8.68t9.239999999999998 8.68q-9.239999999999998 2.8-18.479999999999997 0Z" fill={`url(#w${uid})`}/>
      <path d="M19.76 40.12q0-8.68 9.239999999999998-8.68t9.239999999999998 8.68q-9.239999999999998 2.8-18.479999999999997 0Z" fill={`url(#s${uid})`}/>
      <path d="M19.76 40.12q0-8.68 9.239999999999998-8.68t9.239999999999998 8.68q-9.239999999999998 2.8-18.479999999999997 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20 46h17" fill="none" stroke="#fffd" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

