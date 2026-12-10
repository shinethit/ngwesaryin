import { useId, type SVGProps } from "react";

// vinyl — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function VinylIcon({ size = 32, hue = 330, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-vinyl ${className}`}
      style={{ "--h": hue, "--h2": 48, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-vinyl{overflow:visible}.ki-vinyl *{transform-box:fill-box;transform-origin:center}.ki-vinyl [transform]{transform-box:view-box;transform-origin:0 0}.ki-vinyl .dk{transform-box:view-box;transform-origin:28px 33px}.ki-vinyl .ta{transform-box:view-box;transform-origin:52.5px 12px}.ki-vinyl:hover .dk,.ki-vinyl.ki-on .dk{animation:ki-vinyl-spin 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-vinyl:hover .ta,.ki-vinyl.ki-on .ta{animation:ki-vinyl-arm 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-vinyl:hover .sh,.ki-vinyl.ki-on .sh{animation:ki-vinyl-shd 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-vinyl-spin{0%{transform:none}12%{transform:rotate(-20deg)}100%{transform:rotate(720deg)}}@keyframes ki-vinyl-arm{0%,100%{transform:none}10%{transform:rotate(-3deg)}26%{transform:rotate(-16deg) scale(1.05)}36%{transform:rotate(-16deg) scale(1.06)}48%{transform:rotate(1.5deg) scale(.99);animation-timing-function:ease-out}56%{transform:rotate(-1deg)}64%{transform:rotate(.4deg)}74%{transform:none}}@keyframes ki-vinyl-shd{0%,100%{transform:none}26%,36%{transform:translateX(1.5px) scaleX(1.03)}}@media (prefers-reduced-motion:reduce){.ki-vinyl *{animation:none!important}}`}</style>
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
      <linearGradient id={`mx${uid}`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6d737d"/>
      <stop offset=".22" stopColor="#eef0f3"/>
      <stop offset=".42" stopColor="#a4aab3"/>
      <stop offset=".66" stopColor="#fafbfc"/>
      <stop offset="1" stopColor="#5e646e"/>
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
      <ellipse cx="31.5" cy="59" rx="23" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="30.8" cy="58.4" rx="12.4" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <path d="M6 33a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" fill={`url(#q${uid})`}/>
      <path d="M6 33a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" fill={`url(#s${uid})`}/>
      <path d="M6 33a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M9 33a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z M12 33a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z M15 33a13 13 0 1 0 26 0a13 13 0 1 0 -26 0Z M17.5 33a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z" stroke="#fff" strokeOpacity=".09" strokeWidth=".8"/>
      <path d="M14.5 21.5A18 18 0 0 1 24 15.4" stroke="#fff" strokeOpacity=".4" strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M41.5 44.5A18 18 0 0 1 32 50.6" stroke="#fff" strokeOpacity=".18" strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M20 33a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#b${uid})`}/>
      <path d="M20 33a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#s${uid})`}/>
      <path d="M20 33a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="dk">
      <path d="M23.5 30L32.5 30A1 1 0 0 0 32.5 28L23.5 28A1 1 0 0 0 23.5 30Z" fill="#fff" opacity=".75"/>
      <path d="M25 38.3L31 38.3A0.8 0.8 0 0 0 31 36.7L25 36.7A0.8 0.8 0 0 0 25 38.3Z" fill="#fff" opacity=".55"/>
      <path d="M32 33.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z" style={{ fill: "oklch(.45 .15 var(--h))" }}/>
      </g>
      <path d="M26.3 33a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M26.3 33a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M26.3 33a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25.81 28.88A1.6 0.8 -35 1 0 23.19 30.72A1.6 0.8 -35 1 0 25.81 28.88Z" fill="#fff" opacity="0.5"/>
      <g className="ta">
      <path d="M46.5 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#mr${uid})`}/>
      <path d="M46.5 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#s${uid})`}/>
      <path d="M46.5 12a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M52.5 12 49.5 36.5 45 41" stroke="#4a4e57" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M52.5 12 49.5 36.5 45 41" stroke={`url(#mx${uid})`} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M49.5 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#q${uid})`}/>
      <path d="M49.5 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#s${uid})`}/>
      <path d="M49.5 12a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M51.83 8.77A1.6 0.9 -40 1 0 49.37 10.83A1.6 0.9 -40 1 0 51.83 8.77Z" fill="#fff" opacity="0.9"/>
      <path d="M40.76 42.84L44.76 46.84A2.6 2.6 0 0 0 48.44 43.16L44.44 39.16A2.6 2.6 0 0 0 40.76 42.84Z" fill={`url(#c${uid})`}/>
      <path d="M40.76 42.84L44.76 46.84A2.6 2.6 0 0 0 48.44 43.16L44.44 39.16A2.6 2.6 0 0 0 40.76 42.84Z" fill={`url(#s${uid})`}/>
      <path d="M40.76 42.84L44.76 46.84A2.6 2.6 0 0 0 48.44 43.16L44.44 39.16A2.6 2.6 0 0 0 40.76 42.84Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

