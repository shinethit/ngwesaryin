import { useId, type SVGProps } from "react";

// save — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SaveIcon({ size = 32, hue = 267, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-save ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-save{overflow:visible}.ki-save *{transform-box:fill-box;transform-origin:center}.ki-save [transform]{transform-box:view-box;transform-origin:0 0}.ki-save:hover .slider,.ki-save.ki-on .slider{animation:ki-save-slider 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-save-slider{0%,100%{transform:none}12%{transform:translate(-1px,0px)}32%{transform:translate(5px,0px)}58%{transform:translate(5px,0px)}80%{transform:translate(-0.6px,0px)}}@media (prefers-reduced-motion:reduce){.ki-save *{animation:none!important}}`}</style>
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
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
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
      <path d="M12 8h34l9 9v35q0 4-4 4H12q-4 0-4-4V12q0-4 4-4Z" fill={`url(#b${uid})`}/>
      <path d="M12 8h34l9 9v35q0 4-4 4H12q-4 0-4-4V12q0-4 4-4Z" fill={`url(#s${uid})`}/>
      <path d="M12 8h34l9 9v35q0 4-4 4H12q-4 0-4-4V12q0-4 4-4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19 34h24a3 3 0 0 1 3 3v14a3 3 0 0 1 -3 3h-24a3 3 0 0 1 -3 -3v-14a3 3 0 0 1 3 -3Z" fill={`url(#p${uid})`}/>
      <path d="M19 34h24a3 3 0 0 1 3 3v14a3 3 0 0 1 -3 3h-24a3 3 0 0 1 -3 -3v-14a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M19 34h24a3 3 0 0 1 3 3v14a3 3 0 0 1 -3 3h-24a3 3 0 0 1 -3 -3v-14a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M21 41h20M21 47h16" fill="none" stroke="#a7aeb5" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="slider">
      <path d="M20 8h21a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-21a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2Z" fill={`url(#m${uid})`}/>
      <path d="M20 8h21a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-21a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M20 8h21a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-21a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M33 9h4a1 1 0 0 1 1 1v9a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-9a1 1 0 0 1 1 -1Z" fill={`url(#q${uid})`}/>
      <path d="M33 9h4a1 1 0 0 1 1 1v9a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-9a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M33 9h4a1 1 0 0 1 1 1v9a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1v-9a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

