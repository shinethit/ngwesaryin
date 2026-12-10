import { useId, type SVGProps } from "react";

// thermometer — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ThermometerIcon({ size = 32, hue = 18, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-thermometer ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-thermometer{overflow:visible}.ki-thermometer *{transform-box:fill-box;transform-origin:center}.ki-thermometer [transform]{transform-box:view-box;transform-origin:0 0}.ki-thermometer .column{transform-box:view-box;transform-origin:32px 46px}.ki-thermometer:hover .column,.ki-thermometer.ki-on .column{animation:ki-thermometer-column 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-thermometer-column{0%,100%{transform:none}12%{transform:scale(1,0.9)}40%{transform:scale(1,1.26)}58%{transform:scale(1,1.18)}81%{transform:scale(1,0.97)}}@media (prefers-reduced-motion:reduce){.ki-thermometer *{animation:none!important}}`}</style>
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
      <path d="M24 14c0-11 17-11 17 0v22c12 11 5 23-9 23-13 0-20-14-8-23Z" fill={`url(#w${uid})`}/>
      <path d="M24 14c0-11 17-11 17 0v22c12 11 5 23-9 23-13 0-20-14-8-23Z" fill={`url(#s${uid})`}/>
      <path d="M24 14c0-11 17-11 17 0v22c12 11 5 23-9 23-13 0-20-14-8-23Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M45 17h5m-5 7h3m-3 7h5" fill="none" stroke="#82909a" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="column">
      <path d="M32 18h0a3 3 0 0 1 3 3v23a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3v-23a3 3 0 0 1 3 -3Z" fill={`url(#b${uid})`}/>
      <path d="M32 18h0a3 3 0 0 1 3 3v23a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3v-23a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M32 18h0a3 3 0 0 1 3 3v23a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3v-23a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M24 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#b${uid})`}/>
      <path d="M24 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#s${uid})`}/>
      <path d="M24 46a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
    </svg>
  );
}

