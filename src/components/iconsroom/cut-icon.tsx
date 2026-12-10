import { useId, type SVGProps } from "react";

// cut — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CutIcon({ size = 32, hue = 15, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-cut ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-cut{overflow:visible}.ki-cut *{transform-box:fill-box;transform-origin:center}.ki-cut [transform]{transform-box:view-box;transform-origin:0 0}.ki-cut .upper{transform-box:view-box;transform-origin:31px 32px}.ki-cut .lower{transform-box:view-box;transform-origin:31px 32px}.ki-cut:hover .upper,.ki-cut.ki-on .upper{animation:ki-cut-upper 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-cut:hover .lower,.ki-cut.ki-on .lower{animation:ki-cut-lower 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-cut-upper{0%,100%{transform:none}12%{transform:rotate(4.05deg)}36%{transform:rotate(-27deg)}54%{transform:rotate(-18.36deg)}74%{transform:rotate(3.24deg)}88%{transform:rotate(-1.08deg)}}@keyframes ki-cut-lower{0%,100%{transform:none}12%{transform:rotate(-4.05deg)}36%{transform:rotate(27deg)}54%{transform:rotate(18.36deg)}74%{transform:rotate(-3.24deg)}88%{transform:rotate(1.08deg)}}@media (prefers-reduced-motion:reduce){.ki-cut *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
      </radialGradient>
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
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
      <g className="upper">
      <path d="M14 44 46 9q3-3 3 1L30 38l-11 11Z" fill={`url(#m${uid})`}/>
      <path d="M14 44 46 9q3-3 3 1L30 38l-11 11Z" fill={`url(#s${uid})`}/>
      <path d="M14 44 46 9q3-3 3 1L30 38l-11 11Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M6.5 48a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0Z" fill={`url(#b${uid})`}/>
      <path d="M6.5 48a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0Z" fill={`url(#s${uid})`}/>
      <path d="M6.5 48a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10.8 48a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0Z" fill={`url(#q${uid})`}/>
      <path d="M10.8 48a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M10.8 48a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="lower">
      <path d="M44 47 17 12q-2-5 2-2l22 23 9 11Z" fill={`url(#m${uid})`}/>
      <path d="M44 47 17 12q-2-5 2-2l22 23 9 11Z" fill={`url(#s${uid})`}/>
      <path d="M44 47 17 12q-2-5 2-2l22 23 9 11Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38.5 47a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0Z" fill={`url(#b${uid})`}/>
      <path d="M38.5 47a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0Z" fill={`url(#s${uid})`}/>
      <path d="M38.5 47a8.5 8.5 0 1 0 17 0a8.5 8.5 0 1 0 -17 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M42.8 47a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0Z" fill={`url(#q${uid})`}/>
      <path d="M42.8 47a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M42.8 47a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M28.2 32a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0Z" fill={`url(#mr${uid})`}/>
      <path d="M28.2 32a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0Z" fill={`url(#s${uid})`}/>
      <path d="M28.2 32a2.8 2.8 0 1 0 5.6 0a2.8 2.8 0 1 0 -5.6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
    </svg>
  );
}

