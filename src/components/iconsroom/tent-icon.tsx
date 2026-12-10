import { useId, type SVGProps } from "react";

// tent — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function TentIcon({ size = 32, hue = 45, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-tent ${className}`}
      style={{ "--h": hue, "--h2": 195, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-tent{overflow:visible}.ki-tent *{transform-box:fill-box;transform-origin:center}.ki-tent [transform]{transform-box:view-box;transform-origin:0 0}.ki-tent .tn-tn{transform-origin:50% 100%}.ki-tent .tn-fl{transform-box:view-box;transform-origin:32px 19.5px}.ki-tent .tn-fr{transform-box:view-box;transform-origin:32px 19.5px}.ki-tent .tn-gw{opacity:0}.ki-tent .tn-fg{transform-box:view-box;transform-origin:33.6px 6.2px}.ki-tent:hover .tn-tn,.ki-tent.ki-on .tn-tn{animation:ki-tent-breathe 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-tent:hover .tn-fl,.ki-tent.ki-on .tn-fl{animation:ki-tent-fl 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-tent:hover .tn-fr,.ki-tent.ki-on .tn-fr{animation:ki-tent-fr 1300ms cubic-bezier(.45,0,.25,1) 50ms;animation-fill-mode:both}.ki-tent:hover .tn-gw,.ki-tent.ki-on .tn-gw{animation:ki-tent-glow 1300ms ease;animation-fill-mode:both}.ki-tent:hover .tn-fg,.ki-tent.ki-on .tn-fg{animation:ki-tent-flag 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-tent-breathe{0%,100%{transform:none}10%{transform:scale(1.03,.96)}26%{transform:scale(.99,1.02)}40%{transform:none}90%{transform:scale(1.015,.985)}}@keyframes ki-tent-fl{0%,100%{transform:none}10%{transform:matrix(1.05,0,0.02,1,0,0)}20%{transform:matrix(0.55,0,-0.16,1,0,0)}30%{transform:matrix(0.1,0,-0.31,1,0,0)}40%{transform:matrix(0.26,0,-0.26,1,0,0)}50%,78%{transform:matrix(0.18,0,-0.28,1,0,0)}86%{transform:matrix(0.6,0,-0.14,1,0,0)}93%{transform:matrix(1.04,0,0.01,1,0,0)}}@keyframes ki-tent-fr{0%,100%{transform:none}10%{transform:matrix(1.05,0,-0.02,1,0,0)}20%{transform:matrix(0.55,0,0.16,1,0,0)}30%{transform:matrix(0.1,0,0.31,1,0,0)}40%{transform:matrix(0.26,0,0.26,1,0,0)}50%,78%{transform:matrix(0.18,0,0.28,1,0,0)}86%{transform:matrix(0.6,0,0.14,1,0,0)}93%{transform:matrix(1.04,0,-0.01,1,0,0)}}@keyframes ki-tent-glow{0%,16%{opacity:0}32%{opacity:1}38%{opacity:.7}46%,78%{opacity:1}90%,100%{opacity:0}}@keyframes ki-tent-flag{0%,100%{transform:none}12%{transform:scaleX(.85) skewY(6deg)}26%{transform:scaleX(1.1) skewY(-9deg)}40%{transform:scaleX(.92) skewY(6deg)}54%{transform:skewY(-3deg)}68%{transform:skewY(1deg)}}@media (prefers-reduced-motion:reduce){.ki-tent *{animation:none!important}}`}</style>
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
      <radialGradient id={`c${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.98 0.0595 var(--h2))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.87 0.136 var(--h2))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.68 0.17 var(--h2))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.6 0.1615 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.68 0.14450000000000002 var(--h2))" }}/>
      </radialGradient>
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
      <clipPath id={`cp${uid}`}>
      <path d="M32 19.5 43.6 53H20.4Z"/>
      </clipPath>
      <radialGradient id={`tglow${uid}`} cx=".5" cy=".78" r=".6">
      <stop offset="0" stopColor="#fff6c8"/>
      <stop offset=".45" stopColor="#ffc861"/>
      <stop offset="1" stopColor="#e08a2c" stopOpacity="0"/>
      </radialGradient>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="58" rx="25" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="57.4" rx="13.64" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="tn-tn">
      <path d="M32.8 11V3.5" stroke={`url(#o${uid})`} strokeWidth="2" strokeLinecap="round"/>
      <g className="tn-fg">
      <path d="M33.6 3.4 44 6.6 33.6 9.8Z" fill={`url(#c${uid})`}/>
      <path d="M33.6 3.4 44 6.6 33.6 9.8Z" fill={`url(#s${uid})`}/>
      <path d="M33.6 3.4 44 6.6 33.6 9.8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M29.6 11.8Q32 7.5 34.4 11.8L53.5 49.6Q55 53 51.5 53H12.5Q9 53 10.5 49.6Z" fill={`url(#b${uid})`}/>
      <path d="M29.6 11.8Q32 7.5 34.4 11.8L53.5 49.6Q55 53 51.5 53H12.5Q9 53 10.5 49.6Z" fill={`url(#s${uid})`}/>
      <path d="M29.6 11.8Q32 7.5 34.4 11.8L53.5 49.6Q55 53 51.5 53H12.5Q9 53 10.5 49.6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 9 53.6 50Q54.8 53 51.5 53H32Z" fill={`url(#d${uid})`} opacity=".42"/>
      <path d="M32 19.5 43.6 53H20.4Z" style={{ fill: "oklch(.3 .06 var(--h))" }}/>
      <g clipPath={`url(#cp${uid})`}>
      <g className="tn-gw">
      <path d="M18 53C18 40 25 33 32 33S46 40 46 53Z" fill={`url(#tglow${uid})`}/>
      <path d="M31.400000000000002 43h1.2a1.6 1.6 0 0 1 1.6 1.6v3.3a1.6 1.6 0 0 1 -1.6 1.6h-1.2a1.6 1.6 0 0 1 -1.6 -1.6v-3.3a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#c${uid})`}/>
      <path d="M31.400000000000002 43h1.2a1.6 1.6 0 0 1 1.6 1.6v3.3a1.6 1.6 0 0 1 -1.6 1.6h-1.2a1.6 1.6 0 0 1 -1.6 -1.6v-3.3a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#s${uid})`}/>
      <path d="M31.400000000000002 43h1.2a1.6 1.6 0 0 1 1.6 1.6v3.3a1.6 1.6 0 0 1 -1.6 1.6h-1.2a1.6 1.6 0 0 1 -1.6 -1.6v-3.3a1.6 1.6 0 0 1 1.6 -1.6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30.7 46.2a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z" fill="#fff8d0"/>
      </g>
      </g>
      <g className="tn-fl">
      <path d="M32 19.5V53H20.4Z" fill={`url(#d${uid})`}/>
      <path d="M32 19.5V53H20.4Z" fill={`url(#s${uid})`}/>
      <path d="M32 19.5V53H20.4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="tn-fr">
      <path d="M32 19.5 43.6 53H32Z" fill={`url(#d${uid})`}/>
      <path d="M32 19.5 43.6 53H32Z" fill={`url(#s${uid})`}/>
      <path d="M32 19.5 43.6 53H32Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32.6 22v30" stroke="#000" strokeOpacity=".18" strokeWidth=".9" strokeDasharray="1.4 1.2"/>
      </g>
      <path d="M8.5 53H55.5" stroke={`url(#o${uid})`} strokeWidth="2.4" strokeLinecap="round"/>
      <path d="M26.07 19.71A7 1.3 -64 1 0 19.93 32.29A7 1.3 -64 1 0 26.07 19.71Z" fill="#fff" opacity="0.7"/>
      <path d="M16.2 44A1.2 1.2 0 1 0 13.8 44A1.2 1.2 0 1 0 16.2 44Z" fill="#fff" opacity="0.5"/>
      </g>
    </svg>
  );
}

