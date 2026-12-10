import { useId, type SVGProps } from "react";

// barcode — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function BarcodeIcon({ size = 32, hue = 16, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-barcode ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-barcode{overflow:visible}.ki-barcode *{transform-box:fill-box;transform-origin:center}.ki-barcode [transform]{transform-box:view-box;transform-origin:0 0}.ki-barcode:hover .beam,.ki-barcode.ki-on .beam{animation:ki-barcode-beam 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-barcode-beam{0%,100%{transform:none}12%{transform:translate(0px,-2px)}33%{transform:translate(0px,-12px)}61%{transform:translate(0px,13px)}84%{transform:translate(0px,-1px)}}@media (prefers-reduced-motion:reduce){.ki-barcode *{animation:none!important}}`}</style>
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
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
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
      <path d="M11 11h42a5 5 0 0 1 5 5v32a5 5 0 0 1 -5 5h-42a5 5 0 0 1 -5 -5v-32a5 5 0 0 1 5 -5Z" fill={`url(#p${uid})`}/>
      <path d="M11 11h42a5 5 0 0 1 5 5v32a5 5 0 0 1 -5 5h-42a5 5 0 0 1 -5 -5v-32a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M11 11h42a5 5 0 0 1 5 5v32a5 5 0 0 1 -5 5h-42a5 5 0 0 1 -5 -5v-32a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M13.5 18h1a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-1a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#q${uid})`}/>
      <path d="M13.5 18h1a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-1a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#s${uid})`}/>
      <path d="M13.5 18h1a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-1a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.5 18h2a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-2a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#q${uid})`}/>
      <path d="M18.5 18h2a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-2a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#s${uid})`}/>
      <path d="M18.5 18h2a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-2a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24.5 18h0.5a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-0.5a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#q${uid})`}/>
      <path d="M24.5 18h0.5a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-0.5a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#s${uid})`}/>
      <path d="M24.5 18h0.5a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-0.5a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29.5 18h3a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-3a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#q${uid})`}/>
      <path d="M29.5 18h3a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-3a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#s${uid})`}/>
      <path d="M29.5 18h3a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-3a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M36.5 18h1a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-1a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#q${uid})`}/>
      <path d="M36.5 18h1a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-1a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#s${uid})`}/>
      <path d="M36.5 18h1a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-1a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M42.5 18h2a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-2a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#q${uid})`}/>
      <path d="M42.5 18h2a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-2a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#s${uid})`}/>
      <path d="M42.5 18h2a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-2a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M48.5 18h0.7a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-0.7a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#q${uid})`}/>
      <path d="M48.5 18h0.7a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-0.7a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" fill={`url(#s${uid})`}/>
      <path d="M48.5 18h0.7a0.5 0.5 0 0 1 0.5 0.5v24a0.5 0.5 0 0 1 -0.5 0.5h-0.7a0.5 0.5 0 0 1 -0.5 -0.5v-24a0.5 0.5 0 0 1 0.5 -0.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="beam">
      <path d="M9.5 30h45a1.5 1.5 0 0 1 1.5 1.5v0a1.5 1.5 0 0 1 -1.5 1.5h-45a1.5 1.5 0 0 1 -1.5 -1.5v0a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#b${uid})`}/>
      <path d="M9.5 30h45a1.5 1.5 0 0 1 1.5 1.5v0a1.5 1.5 0 0 1 -1.5 1.5h-45a1.5 1.5 0 0 1 -1.5 -1.5v0a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M9.5 30h45a1.5 1.5 0 0 1 1.5 1.5v0a1.5 1.5 0 0 1 -1.5 1.5h-45a1.5 1.5 0 0 1 -1.5 -1.5v0a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

