import { useId, type SVGProps } from "react";

// flame — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function FlameIcon({ size = 32, hue = 38, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-flame ${className}`}
      style={{ "--h": hue, "--h2": 80, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-flame{overflow:visible}.ki-flame *{transform-box:fill-box;transform-origin:center}.ki-flame [transform]{transform-box:view-box;transform-origin:0 0}.ki-flame .fo,.ki-flame .fi{transform-origin:50% 100%}.ki-flame .b1,.ki-flame .b2{opacity:0}.ki-flame:hover .fo,.ki-flame.ki-on .fo{animation:ki-flame-fo 550ms cubic-bezier(.45,0,.25,1) 2;animation-fill-mode:both}.ki-flame:hover .fi,.ki-flame.ki-on .fi{animation:ki-flame-fi 500ms cubic-bezier(.45,0,.25,1) 2;animation-fill-mode:both}.ki-flame:hover .b1,.ki-flame.ki-on .b1{animation:ki-flame-em 900ms cubic-bezier(.22,1,.36,1) 100ms;animation-fill-mode:both}.ki-flame:hover .b2,.ki-flame.ki-on .b2{animation:ki-flame-em 900ms cubic-bezier(.22,1,.36,1) 400ms;animation-fill-mode:both}@keyframes ki-flame-fo{0%,100%{transform:none}25%{transform:scale(.95,1.09) skewX(-4deg)}50%{transform:scale(1.05,.94) skewX(3deg)}75%{transform:scale(.98,1.05) skewX(-1.5deg)}}@keyframes ki-flame-fi{0%,100%{transform:none}30%{transform:scale(.9,1.16) skewX(5deg)}60%{transform:scale(1.08,.9) skewX(-3deg)}}@keyframes ki-flame-em{0%{opacity:0;transform:translateY(22px) scale(.5)}30%{opacity:1}100%{opacity:0;transform:translateY(-6px) scale(1)}}@media (prefers-reduced-motion:reduce){.ki-flame *{animation:none!important}}`}</style>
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
      <filter id={`g${uid}`} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2"/>
      <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/>
      </filter>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="16" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="8.06" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g filter={`url(#g${uid})`}>
      <g className="fo">
      <path d="M32 58c-11.6 0-18.5-7.5-18.5-17.5 0-9.5 6.4-14.6 9.6-22.7 1.3 5 4.2 8 7.4 9.2C30.2 18.6 33.4 10 39.6 4c1.3 9.6 14.9 17.8 14.9 36.4C54.5 50.6 45 58 32 58z" fill={`url(#b${uid})`}/>
      </g>
      <g className="b1">
      <path d="M23.6 12a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0Z" fill={`url(#b${uid})`}/>
      </g>
      <g className="b2">
      <path d="M42 14a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#b${uid})`}/>
      </g>
      </g>
      <g className="fo">
      <path d="M32 58c-11.6 0-18.5-7.5-18.5-17.5 0-9.5 6.4-14.6 9.6-22.7 1.3 5 4.2 8 7.4 9.2C30.2 18.6 33.4 10 39.6 4c1.3 9.6 14.9 17.8 14.9 36.4C54.5 50.6 45 58 32 58z" fill={`url(#s${uid})`}/>
      </g>
      <g className="fi">
      <path d="M32.5 58c-6 0-10-3.8-10-9 0-5.3 4.2-7.8 6.4-12.6 1.1 3 3.1 4.5 5.1 5 1.2-3.3 2.5-5.4 4.6-7.6 2.2 4.5 3.9 8.7 3.9 15.2 0 5.3-4.2 9-10 9z" fill={`url(#c${uid})`}/>
      <path d="M32.5 58c-6 0-10-3.8-10-9 0-5.3 4.2-7.8 6.4-12.6 1.1 3 3.1 4.5 5.1 5 1.2-3.3 2.5-5.4 4.6-7.6 2.2 4.5 3.9 8.7 3.9 15.2 0 5.3-4.2 9-10 9z" fill={`url(#s${uid})`}/>
      <path d="M32.5 58c-6 0-10-3.8-10-9 0-5.3 4.2-7.8 6.4-12.6 1.1 3 3.1 4.5 5.1 5 1.2-3.3 2.5-5.4 4.6-7.6 2.2 4.5 3.9 8.7 3.9 15.2 0 5.3-4.2 9-10 9z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29.38 50.24A1.4 3 10 1 0 26.62 49.76A1.4 3 10 1 0 29.38 50.24Z" fill="#fff" opacity="0.7"/>
      </g>
    </svg>
  );
}

