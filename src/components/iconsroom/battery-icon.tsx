import { useId, type SVGProps } from "react";

// battery — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function BatteryIcon({ size = 32, hue = 145, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-battery ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-battery{overflow:visible}.ki-battery *{transform-box:fill-box;transform-origin:center}.ki-battery [transform]{transform-box:view-box;transform-origin:0 0}.ki-battery .lq{transform:translate(0,9px)}.ki-battery .bo{transform-origin:50% 50%}.ki-battery:hover .lq,.ki-battery.ki-on .lq{animation:ki-battery-fill 1500ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-battery:hover .bo,.ki-battery.ki-on .bo{animation:ki-battery-bo 1500ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-battery-fill{0%{transform:translate(0,9px)}100%{transform:translate(20px,-8px)}}@keyframes ki-battery-bo{0%,100%{transform:none}20%{transform:scale(.8)}45%{transform:scale(1.22) rotate(-6deg)}62%{transform:scale(.95)}80%{transform:scale(1.03)}}@media (prefers-reduced-motion:reduce){.ki-battery *{animation:none!important}}`}</style>
      <defs>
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
      <path d="M15.5 22.5h29a5 5 0 0 1 5 5v9a5 5 0 0 1 -5 5h-29a5 5 0 0 1 -5 -5v-9a5 5 0 0 1 5 -5Z"/>
      </clipPath>
      </defs>
      <g className="sh">
      <ellipse cx="31.5" cy="52" rx="27" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="30.8" cy="51.4" rx="14.88" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <path d="M58.5 26.5h0a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-6a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#w${uid})`}/>
      <path d="M58.5 26.5h0a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-6a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M58.5 26.5h0a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-6a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15 17h30a10 10 0 0 1 10 10v10a10 10 0 0 1 -10 10h-30a10 10 0 0 1 -10 -10v-10a10 10 0 0 1 10 -10Z" fill={`url(#w${uid})`}/>
      <path d="M15 17h30a10 10 0 0 1 10 10v10a10 10 0 0 1 -10 10h-30a10 10 0 0 1 -10 -10v-10a10 10 0 0 1 10 -10Z" fill={`url(#s${uid})`}/>
      <path d="M15 17h30a10 10 0 0 1 10 10v10a10 10 0 0 1 -10 10h-30a10 10 0 0 1 -10 -10v-10a10 10 0 0 1 10 -10Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15.5 22.5h29a5 5 0 0 1 5 5v9a5 5 0 0 1 -5 5h-29a5 5 0 0 1 -5 -5v-9a5 5 0 0 1 5 -5Z" style={{ fill: "oklch(.9 .02 var(--h))" }}/>
      <g clipPath={`url(#cp${uid})`}>
      <g className="lq">
      <path d="M-30 30q5-3 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0V60H-30z" fill={`url(#bu${uid})`}/>
      <path d="M-30 30q5-3 10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0t10 0" stroke="#fff" strokeOpacity=".7" strokeWidth="1.2"/>
      </g>
      </g>
      <g className="bo">
      <path d="M33 23.5l-9.5 10.5h6.8L28 41l9.5-10.6h-6.8z" fill="#fff" stroke="#fff" strokeWidth="1.5" strokeLinejoin="round"/>
      </g>
      <path d="M18 21A5 1.3 0 1 0 8 21A5 1.3 0 1 0 18 21Z" fill="#fff" opacity="0.8"/>
    </svg>
  );
}

