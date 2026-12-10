import { useId, type SVGProps } from "react";

// car — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CarIcon({ size = 32, hue = 355, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-car ${className}`}
      style={{ "--h": hue, "--h2": 210, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-car{overflow:visible}.ki-car *{transform-box:fill-box;transform-origin:center}.ki-car [transform]{transform-box:view-box;transform-origin:0 0}.ki-car .car-bd{transform-origin:50% 100%}.ki-car .car-pf{opacity:0}.ki-car:hover .car-car,.ki-car.ki-on .car-car{animation:ki-car-roll 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-car:hover .car-bd,.ki-car.ki-on .car-bd{animation:ki-car-bounce 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-car:hover .car-w1,.ki-car.ki-on .car-w1{animation:ki-car-wheel 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-car:hover .car-w2,.ki-car.ki-on .car-w2{animation:ki-car-wheel 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-car:hover .car-pf,.ki-car.ki-on .car-pf{animation:ki-car-puff 700ms cubic-bezier(.22,1,.36,1) 100ms;animation-fill-mode:both}.ki-car:hover .sh,.ki-car.ki-on .sh{animation:ki-car-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-car-roll{0%,100%{transform:none}10%{transform:translateX(-2px)}32%{transform:translateX(3.5px)}50%{transform:translateX(1px)}68%{transform:translateX(-.5px)}}@keyframes ki-car-bounce{0%,100%{transform:none}10%{transform:translateY(1.2px) rotate(1deg) scale(1.02,.97)}28%{transform:translateY(-3.5px) rotate(-3.5deg)}44%{transform:translateY(1px) rotate(2deg) scale(1.02,.96)}58%{transform:translateY(-1.2px) rotate(-1deg)}72%{transform:translateY(.3px) rotate(.4deg)}86%{transform:none}}@keyframes ki-car-wheel{0%{transform:none}10%{transform:rotate(-30deg)}50%{transform:rotate(385deg)}68%{transform:rotate(354deg)}84%{transform:rotate(362deg)}100%{transform:rotate(360deg)}}@keyframes ki-car-puff{0%{opacity:0;transform:scale(.3)}25%{opacity:1;transform:scale(1)}100%{opacity:0;transform:translate(-5px,-6px) scale(1.5)}}@keyframes ki-car-shd{0%,100%{transform:none}10%{transform:translateX(-2px)}28%{transform:translateX(3px) scaleX(.94)}44%{transform:translateX(1px) scaleX(1.05)}}@media (prefers-reduced-motion:reduce){.ki-car *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="56.5" rx="25" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="55.9" rx="13.64" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="car-pf">
      <path d="M3.9 44a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#w${uid})`}/>
      <path d="M1.6 41.5a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#w${uid})`}/>
      </g>
      <g className="car-car">
      <g className="car-bd">
      <path d="M15.25 14.5h33.5a2.25 2.25 0 0 1 2.25 2.25v0a2.25 2.25 0 0 1 -2.25 2.25h-33.5a2.25 2.25 0 0 1 -2.25 -2.25v0a2.25 2.25 0 0 1 2.25 -2.25Z" fill={`url(#o${uid})`}/>
      <path d="M15.25 14.5h33.5a2.25 2.25 0 0 1 2.25 2.25v0a2.25 2.25 0 0 1 -2.25 2.25h-33.5a2.25 2.25 0 0 1 -2.25 -2.25v0a2.25 2.25 0 0 1 2.25 -2.25Z" fill={`url(#s${uid})`}/>
      <path d="M15.25 14.5h33.5a2.25 2.25 0 0 1 2.25 2.25v0a2.25 2.25 0 0 1 -2.25 2.25h-33.5a2.25 2.25 0 0 1 -2.25 -2.25v0a2.25 2.25 0 0 1 2.25 -2.25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15.5 16.6H48" stroke="#fff" strokeOpacity=".4" strokeWidth=".9" strokeLinecap="round"/>
      <path d="M22.8 18.5h1a0.8 0.8 0 0 1 0.8 0.8v1.4a0.8 0.8 0 0 1 -0.8 0.8h-1a0.8 0.8 0 0 1 -0.8 -0.8v-1.4a0.8 0.8 0 0 1 0.8 -0.8Z" fill={`url(#q${uid})`}/>
      <path d="M22.8 18.5h1a0.8 0.8 0 0 1 0.8 0.8v1.4a0.8 0.8 0 0 1 -0.8 0.8h-1a0.8 0.8 0 0 1 -0.8 -0.8v-1.4a0.8 0.8 0 0 1 0.8 -0.8Z" fill={`url(#s${uid})`}/>
      <path d="M22.8 18.5h1a0.8 0.8 0 0 1 0.8 0.8v1.4a0.8 0.8 0 0 1 -0.8 0.8h-1a0.8 0.8 0 0 1 -0.8 -0.8v-1.4a0.8 0.8 0 0 1 0.8 -0.8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M40.8 18.5h1a0.8 0.8 0 0 1 0.8 0.8v1.4a0.8 0.8 0 0 1 -0.8 0.8h-1a0.8 0.8 0 0 1 -0.8 -0.8v-1.4a0.8 0.8 0 0 1 0.8 -0.8Z" fill={`url(#q${uid})`}/>
      <path d="M40.8 18.5h1a0.8 0.8 0 0 1 0.8 0.8v1.4a0.8 0.8 0 0 1 -0.8 0.8h-1a0.8 0.8 0 0 1 -0.8 -0.8v-1.4a0.8 0.8 0 0 1 0.8 -0.8Z" fill={`url(#s${uid})`}/>
      <path d="M40.8 18.5h1a0.8 0.8 0 0 1 0.8 0.8v1.4a0.8 0.8 0 0 1 -0.8 0.8h-1a0.8 0.8 0 0 1 -0.8 -0.8v-1.4a0.8 0.8 0 0 1 0.8 -0.8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16.5 34C18.5 25 22.5 20.5 29.5 20.5H38.5C43.5 20.5 47 24.5 49.5 34Z" fill={`url(#b${uid})`}/>
      <path d="M16.5 34C18.5 25 22.5 20.5 29.5 20.5H38.5C43.5 20.5 47 24.5 49.5 34Z" fill={`url(#s${uid})`}/>
      <path d="M16.5 34C18.5 25 22.5 20.5 29.5 20.5H38.5C43.5 20.5 47 24.5 49.5 34Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20.6 32C22 26.6 25 23.6 29.5 23.6H32.6V32Z" fill={`url(#c${uid})`}/>
      <path d="M20.6 32C22 26.6 25 23.6 29.5 23.6H32.6V32Z" fill={`url(#s${uid})`}/>
      <path d="M20.6 32C22 26.6 25 23.6 29.5 23.6H32.6V32Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M35.4 23.6H38.5C41.5 23.6 44 26.6 45.4 32H35.4Z" fill={`url(#c${uid})`}/>
      <path d="M35.4 23.6H38.5C41.5 23.6 44 26.6 45.4 32H35.4Z" fill={`url(#s${uid})`}/>
      <path d="M35.4 23.6H38.5C41.5 23.6 44 26.6 45.4 32H35.4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M8 44.5V41C8 37 10.5 34.3 15 33.5L17 33.2H49C54 33.8 57 36.5 57 40.5V44.5C57 46.4 55.6 48 53.6 48H11.4C9.5 48 8 46.4 8 44.5Z" fill={`url(#b${uid})`}/>
      <path d="M8 44.5V41C8 37 10.5 34.3 15 33.5L17 33.2H49C54 33.8 57 36.5 57 40.5V44.5C57 46.4 55.6 48 53.6 48H11.4C9.5 48 8 46.4 8 44.5Z" fill={`url(#s${uid})`}/>
      <path d="M8 44.5V41C8 37 10.5 34.3 15 33.5L17 33.2H49C54 33.8 57 36.5 57 40.5V44.5C57 46.4 55.6 48 53.6 48H11.4C9.5 48 8 46.4 8 44.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M11.3 48A7.7 7.7 0 0 1 26.7 48ZM38.3 48A7.7 7.7 0 0 1 53.7 48Z" style={{ fill: "oklch(.28 .04 var(--h))" }}/>
      <path d="M33.5 34.5V45" style={{ stroke: "oklch(.4 .12 var(--h))" }} strokeOpacity=".35" strokeWidth="1" strokeLinecap="round"/>
      <path d="M36.75 37h2.9a0.75 0.75 0 0 1 0.75 0.75v0a0.75 0.75 0 0 1 -0.75 0.75h-2.9a0.75 0.75 0 0 1 -0.75 -0.75v0a0.75 0.75 0 0 1 0.75 -0.75Z" fill={`url(#m${uid})`}/>
      <path d="M36.75 37h2.9a0.75 0.75 0 0 1 0.75 0.75v0a0.75 0.75 0 0 1 -0.75 0.75h-2.9a0.75 0.75 0 0 1 -0.75 -0.75v0a0.75 0.75 0 0 1 0.75 -0.75Z" fill={`url(#s${uid})`}/>
      <path d="M36.75 37h2.9a0.75 0.75 0 0 1 0.75 0.75v0a0.75 0.75 0 0 1 -0.75 0.75h-2.9a0.75 0.75 0 0 1 -0.75 -0.75v0a0.75 0.75 0 0 1 0.75 -0.75Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M52.7 38.4a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" style={{ fill: "oklch(.96 .09 95)" }}/>
      <path d="M9 37.5h0a1 1 0 0 1 1 1v1.6a1 1 0 0 1 -1 1h0a1 1 0 0 1 -1 -1v-1.6a1 1 0 0 1 1 -1Z" style={{ fill: "oklch(.6 .2 25)" }}/>
      <path d="M52.6 43.6h4.2a1.6 1.6 0 0 1 1.6 1.6v0a1.6 1.6 0 0 1 -1.6 1.6h-4.2a1.6 1.6 0 0 1 -1.6 -1.6v0a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#m${uid})`}/>
      <path d="M52.6 43.6h4.2a1.6 1.6 0 0 1 1.6 1.6v0a1.6 1.6 0 0 1 -1.6 1.6h-4.2a1.6 1.6 0 0 1 -1.6 -1.6v0a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#s${uid})`}/>
      <path d="M52.6 43.6h4.2a1.6 1.6 0 0 1 1.6 1.6v0a1.6 1.6 0 0 1 -1.6 1.6h-4.2a1.6 1.6 0 0 1 -1.6 -1.6v0a1.6 1.6 0 0 1 1.6 -1.6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M8 43.6h3.8a1.6 1.6 0 0 1 1.6 1.6v0a1.6 1.6 0 0 1 -1.6 1.6h-3.8a1.6 1.6 0 0 1 -1.6 -1.6v0a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#m${uid})`}/>
      <path d="M8 43.6h3.8a1.6 1.6 0 0 1 1.6 1.6v0a1.6 1.6 0 0 1 -1.6 1.6h-3.8a1.6 1.6 0 0 1 -1.6 -1.6v0a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#s${uid})`}/>
      <path d="M8 43.6h3.8a1.6 1.6 0 0 1 1.6 1.6v0a1.6 1.6 0 0 1 -1.6 1.6h-3.8a1.6 1.6 0 0 1 -1.6 -1.6v0a1.6 1.6 0 0 1 1.6 -1.6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17.09 36.67A3.2 1 -15 1 0 10.91 38.33A3.2 1 -15 1 0 17.09 36.67Z" fill="#fff" opacity="0.8"/>
      <path d="M29.5 21.8A3.5 0.7 0 1 0 22.5 21.8A3.5 0.7 0 1 0 29.5 21.8Z" fill="#fff" opacity="0.6"/>
      <path d="M25.03 24.77A1.6 0.7 -50 1 0 22.97 27.23A1.6 0.7 -50 1 0 25.03 24.77Z" fill="#fff" opacity="0.7"/>
      </g>
      <g className="car-w1">
      <path d="M12.8 48a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0Z" fill={`url(#q${uid})`}/>
      <path d="M12.8 48a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M12.8 48a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#mr${uid})`}/>
      <path d="M16 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#s${uid})`}/>
      <path d="M16 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19 46v4M17 48h4" style={{ stroke: "oklch(.45 0 0)" }} strokeWidth="1" strokeLinecap="round"/>
      </g>
      <g className="car-w2">
      <path d="M39.8 48a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0Z" fill={`url(#q${uid})`}/>
      <path d="M39.8 48a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M39.8 48a6.2 6.2 0 1 0 12.4 0a6.2 6.2 0 1 0 -12.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M43 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#mr${uid})`}/>
      <path d="M43 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#s${uid})`}/>
      <path d="M43 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M46 46v4M44 48h4" style={{ stroke: "oklch(.45 0 0)" }} strokeWidth="1" strokeLinecap="round"/>
      </g>
      </g>
    </svg>
  );
}

