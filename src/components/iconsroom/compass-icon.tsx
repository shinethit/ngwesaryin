import { useId, type SVGProps } from "react";

// compass — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CompassIcon({ size = 32, hue = 25, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-compass ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-compass{overflow:visible}.ki-compass *{transform-box:fill-box;transform-origin:center}.ki-compass [transform]{transform-box:view-box;transform-origin:0 0}.ki-compass .cp-nd{transform-box:view-box;transform-origin:32px 33px}.ki-compass .cp-cs{transform-origin:50% 60%}.ki-compass:hover .cp-nd,.ki-compass.ki-on .cp-nd{animation:ki-compass-spin 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-compass:hover .cp-cs,.ki-compass.ki-on .cp-cs{animation:ki-compass-shake 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-compass:hover .sh,.ki-compass.ki-on .sh{animation:ki-compass-shd 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-compass-spin{0%{transform:none}10%{transform:rotate(-24deg)}38%{transform:rotate(430deg)}51%{transform:rotate(326deg)}63%{transform:rotate(388deg)}75%{transform:rotate(350deg)}87%{transform:rotate(363deg)}100%{transform:rotate(360deg)}}@keyframes ki-compass-shake{0%,100%{transform:none}10%{transform:rotate(-5deg) scale(.97)}26%{transform:rotate(4deg) scale(1.02)}40%{transform:rotate(-2deg)}54%{transform:rotate(1deg)}68%{transform:none}}@keyframes ki-compass-shd{0%,100%{transform:none}10%{transform:scaleX(.95) translateX(-1px)}26%{transform:scaleX(1.03) translateX(1px)}}@media (prefers-reduced-motion:reduce){.ki-compass *{animation:none!important}}`}</style>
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
      <radialGradient id={`k${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#f4f4f6" }}/>
      <stop offset="0.4" style={{ stopColor: "#d9dadf" }}/>
      <stop offset="0.78" style={{ stopColor: "#b3b5bd" }}/>
      <stop offset="0.92" style={{ stopColor: "#a2a4ad" }}/>
      <stop offset="1" style={{ stopColor: "#b8bac2" }}/>
      </radialGradient>
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
      </radialGradient>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
      </linearGradient>
      <linearGradient id={`o${uid}`} x1="0" y1="0" x2="1" y2=".3">
      <stop offset="0" stopColor="#d9a46c"/>
      <stop offset=".5" stopColor="#b47640"/>
      <stop offset="1" stopColor="#7f4c24"/>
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
      <ellipse cx="33.5" cy="59" rx="20" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="10.54" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="cp-cs">
      <path d="M28.6 7.5a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z M30.3 7.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z" fill={`url(#mr${uid})`} fillRule="evenodd"/>
      <path d="M28.6 7.5a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30.900000000000002 9.3h2.2a1.6 1.6 0 0 1 1.6 1.6v1.6a1.6 1.6 0 0 1 -1.6 1.6h-2.2a1.6 1.6 0 0 1 -1.6 -1.6v-1.6a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#m${uid})`}/>
      <path d="M30.900000000000002 9.3h2.2a1.6 1.6 0 0 1 1.6 1.6v1.6a1.6 1.6 0 0 1 -1.6 1.6h-2.2a1.6 1.6 0 0 1 -1.6 -1.6v-1.6a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#s${uid})`}/>
      <path d="M30.900000000000002 9.3h2.2a1.6 1.6 0 0 1 1.6 1.6v1.6a1.6 1.6 0 0 1 -1.6 1.6h-2.2a1.6 1.6 0 0 1 -1.6 -1.6v-1.6a1.6 1.6 0 0 1 1.6 -1.6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10 33a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" fill={`url(#o${uid})`}/>
      <path d="M10 33a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" fill={`url(#s${uid})`}/>
      <path d="M10 33a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16.5 20.5Q19 17 23 15" stroke="#fff" strokeOpacity=".45" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M13.5 33a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0Z" fill={`url(#mr${uid})`}/>
      <path d="M13.5 33a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0Z" fill={`url(#s${uid})`}/>
      <path d="M13.5 33a18.5 18.5 0 1 0 37 0a18.5 18.5 0 1 0 -37 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16 33a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z" fill={`url(#p${uid})`}/>
      <path d="M16 33a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z" fill={`url(#s${uid})`}/>
      <path d="M16 33a16 16 0 1 0 32 0a16 16 0 1 0 -32 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M36.97 20.99L37.59 19.51M41.19 23.81L42.32 22.68M44.01 28.03L45.49 27.41M43.2 33L46.6 33M44.01 37.97L45.49 38.59M41.19 42.19L42.32 43.32M36.97 45.01L37.59 46.49M32 44.2L32 47.6M27.03 45.01L26.41 46.49M22.81 42.19L21.68 43.32M19.99 37.97L18.51 38.59M20.8 33L17.4 33M19.99 28.03L18.51 27.41M22.81 23.81L21.68 22.68M27.03 20.99L26.41 19.51" style={{ stroke: "oklch(.45 .04 60)" }} strokeWidth="1.1" strokeLinecap="round"/>
      <path d="M32 17.6 33.6 20.4H30.4Z" fill={`url(#d${uid})`}/>
      <g className="cp-nd">
      <path d="M32 20.5L35.2 33H28.8Z" fill={`url(#b${uid})`}/>
      <path d="M32 20.5L35.2 33H28.8Z" fill={`url(#s${uid})`}/>
      <path d="M32 20.5L35.2 33H28.8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28.8 33H35.2L32 45.5Z" fill={`url(#k${uid})`}/>
      <path d="M28.8 33H35.2L32 45.5Z" fill={`url(#s${uid})`}/>
      <path d="M28.8 33H35.2L32 45.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29.7 33a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0Z" fill={`url(#mr${uid})`}/>
      <path d="M29.7 33a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0Z" fill={`url(#s${uid})`}/>
      <path d="M29.7 33a2.3 2.3 0 1 0 4.6 0a2.3 2.3 0 1 0 -4.6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M20.5 26A13 13 0 0 1 29 19.6" stroke="#fff" strokeOpacity=".75" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M23.04 21.16A2.4 1 -50 1 0 19.96 24.84A2.4 1 -50 1 0 23.04 21.16Z" fill="#fff" opacity="0.7"/>
      <path d="M19.62 18.88A3 1.1 -45 1 0 15.38 23.12A3 1.1 -45 1 0 19.62 18.88Z" fill="#fff" opacity="0.6"/>
      </g>
    </svg>
  );
}

