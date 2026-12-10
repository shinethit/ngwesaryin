import { useId, type SVGProps } from "react";

// building — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function BuildingIcon({ size = 32, hue = 225, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-building ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-building{overflow:visible}.ki-building *{transform-box:fill-box;transform-origin:center}.ki-building [transform]{transform-box:view-box;transform-origin:0 0}.ki-building .tower{transform-box:view-box;transform-origin:31px 55px}.ki-building:hover .tower,.ki-building.ki-on .tower{animation:ki-building-tower 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-building:hover .entry,.ki-building.ki-on .entry{animation:ki-building-entry 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-building-tower{0%,100%{transform:none}12%{transform:scale(1.02,0.97)}36%{transform:scale(0.98,1.06)}58%{transform:scale(1.01,0.98)}}@keyframes ki-building-entry{0%,100%{transform:none}12%{transform:translate(0px,0.32px)}38%{transform:translate(0px,-2px)}58%{transform:translate(0px,-1.68px)}78%{transform:translate(0px,0.18px)}}@media (prefers-reduced-motion:reduce){.ki-building *{animation:none!important}}`}</style>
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
      <g className="tower">
      <path d="M15 8h33a3 3 0 0 1 3 3v41a3 3 0 0 1 -3 3h-33a3 3 0 0 1 -3 -3v-41a3 3 0 0 1 3 -3Z" fill={`url(#b${uid})`}/>
      <path d="M15 8h33a3 3 0 0 1 3 3v41a3 3 0 0 1 -3 3h-33a3 3 0 0 1 -3 -3v-41a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M15 8h33a3 3 0 0 1 3 3v41a3 3 0 0 1 -3 3h-33a3 3 0 0 1 -3 -3v-41a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12 7h39a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-39a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" fill={`url(#m${uid})`}/>
      <path d="M12 7h39a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-39a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M12 7h39a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-39a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20 18h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#w${uid})`}/>
      <path d="M20 18h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M20 18h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29 18h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#w${uid})`}/>
      <path d="M29 18h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M29 18h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38 18h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#w${uid})`}/>
      <path d="M38 18h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M38 18h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20 27h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#w${uid})`}/>
      <path d="M20 27h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M20 27h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29 27h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#w${uid})`}/>
      <path d="M29 27h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M29 27h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38 27h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#w${uid})`}/>
      <path d="M38 27h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M38 27h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20 36h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#w${uid})`}/>
      <path d="M20 36h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M20 36h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29 36h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#w${uid})`}/>
      <path d="M29 36h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M29 36h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38 36h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#w${uid})`}/>
      <path d="M38 36h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M38 36h3a1 1 0 0 1 1 1v3a1 1 0 0 1 -1 1h-3a1 1 0 0 1 -1 -1v-3a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="entry">
      <path d="M28 44h8a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-7a2 2 0 0 1 2 -2Z" fill={`url(#q${uid})`}/>
      <path d="M28 44h8a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-7a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M28 44h8a2 2 0 0 1 2 2v7a2 2 0 0 1 -2 2h-8a2 2 0 0 1 -2 -2v-7a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 46v8" fill="none" stroke="#d9e7ed" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      </g>
    </svg>
  );
}

