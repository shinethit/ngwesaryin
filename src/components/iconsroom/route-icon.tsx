import { useId, type SVGProps } from "react";

// route — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function RouteIcon({ size = 32, hue = 187, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-route ${className}`}
      style={{ "--h": hue, "--h2": 42, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-route{overflow:visible}.ki-route *{transform-box:fill-box;transform-origin:center}.ki-route [transform]{transform-box:view-box;transform-origin:0 0}.ki-route .pin{transform-box:view-box;transform-origin:47px 29px}.ki-route:hover .pin,.ki-route.ki-on .pin{animation:ki-route-pin 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-route-pin{0%,100%{transform:none}12%{transform:scale(1.07,0.92)}34%{transform:translate(0px,-4px)}54%{transform:scale(1.1,0.87)}74%{transform:scale(0.96,1.03)}}@media (prefers-reduced-motion:reduce){.ki-route *{animation:none!important}}`}</style>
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
      <path d="M16 47h27c12 0 12-15 0-15H24c-12 0-12-15 0-15h19" fill="none" stroke={`url(#du${uid})`} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M16 47h27c12 0 12-15 0-15H24c-12 0-12-15 0-15h19" fill="none" stroke={`url(#bu${uid})`} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M9 47a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#c${uid})`}/>
      <path d="M9 47a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#s${uid})`}/>
      <path d="M9 47a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="pin">
      <path d="M47 4c-11 0-13 12-7 18l7 8 7-8c6-7 4-18-7-18Z" fill={`url(#b${uid})`}/>
      <path d="M47 4c-11 0-13 12-7 18l7 8 7-8c6-7 4-18-7-18Z" fill={`url(#s${uid})`}/>
      <path d="M47 4c-11 0-13 12-7 18l7 8 7-8c6-7 4-18-7-18Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M43.5 14a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0Z" fill={`url(#w${uid})`}/>
      <path d="M43.5 14a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0Z" fill={`url(#s${uid})`}/>
      <path d="M43.5 14a3.5 3.5 0 1 0 7 0a3.5 3.5 0 1 0 -7 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

