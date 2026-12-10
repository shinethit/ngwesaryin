import { useId, type SVGProps } from "react";

// wifi — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function WifiIcon({ size = 32, hue = 218, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-wifi ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-wifi{overflow:visible}.ki-wifi *{transform-box:fill-box;transform-origin:center}.ki-wifi [transform]{transform-box:view-box;transform-origin:0 0}.ki-wifi:hover .point,.ki-wifi.ki-on .point{animation:ki-wifi-point 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-wifi:hover .inner,.ki-wifi.ki-on .inner{animation:ki-wifi-inner 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-wifi:hover .outer,.ki-wifi.ki-on .outer{animation:ki-wifi-outer 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-wifi-point{0%,100%{transform:none}12%{transform:scale(0.92,0.92)}34%{transform:scale(1.18,1.18)}52%{transform:scale(0.96,0.96)}72%{transform:scale(1.03,1.03)}}@keyframes ki-wifi-inner{0%,100%{transform:none}20%{transform:scale(0.96,0.96)}44%{transform:translate(0px,-2px) scale(1.08,1.08)}70%{transform:scale(0.99,0.99)}}@keyframes ki-wifi-outer{0%,100%{transform:none}32%{transform:scale(0.98,0.98)}56%{transform:translate(0px,-3px) scale(1.06,1.06)}78%{transform:scale(0.99,0.99)}}@media (prefers-reduced-motion:reduce){.ki-wifi *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <g className="outer">
      <path d="M6 22q26-23 52 0" fill="none" stroke={`url(#du${uid})`} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M6 22q26-23 52 0" fill="none" stroke={`url(#bu${uid})`} strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="inner">
      <path d="M15 33q17-16 34 0" fill="none" stroke={`url(#du${uid})`} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M15 33q17-16 34 0" fill="none" stroke={`url(#bu${uid})`} strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <path d="M24 42q8-8 16 0" fill="none" stroke={`url(#du${uid})`} strokeWidth="6.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M24 42q8-8 16 0" fill="none" stroke={`url(#bu${uid})`} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="point">
      <path d="M28 51a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" fill={`url(#b${uid})`}/>
      <path d="M28 51a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" fill={`url(#s${uid})`}/>
      <path d="M28 51a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

