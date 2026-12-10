import { useId, type SVGProps } from "react";

// list — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ListIcon({ size = 32, hue = 244, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-list ${className}`}
      style={{ "--h": hue, "--h2": 180, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-list{overflow:visible}.ki-list *{transform-box:fill-box;transform-origin:center}.ki-list [transform]{transform-box:view-box;transform-origin:0 0}.ki-list:hover .first,.ki-list.ki-on .first{animation:ki-list-first 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-list:hover .second,.ki-list.ki-on .second{animation:ki-list-second 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-list:hover .third,.ki-list.ki-on .third{animation:ki-list-third 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-list-first{0%,100%{transform:none}12%{transform:translate(-0.64px,0px)}38%{transform:translate(4px,0px)}58%{transform:translate(3.36px,0px)}78%{transform:translate(-0.36px,0px)}}@keyframes ki-list-second{0%,100%{transform:none}12%{transform:translate(0.64px,0px)}38%{transform:translate(-4px,0px)}58%{transform:translate(-3.36px,0px)}78%{transform:translate(0.36px,0px)}}@keyframes ki-list-third{0%,100%{transform:none}30%{transform:translate(-1px,0px)}52%{transform:translate(4px,0px)}80%{transform:translate(-1px,0px)}}@media (prefers-reduced-motion:reduce){.ki-list *{animation:none!important}}`}</style>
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
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="first">
      <path d="M8.3 16a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0Z" fill={`url(#c${uid})`}/>
      <path d="M8.3 16a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M8.3 16a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24 13h27a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-27a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#b${uid})`}/>
      <path d="M24 13h27a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-27a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M24 13h27a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-27a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="second">
      <path d="M8.3 32a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0Z" fill={`url(#c${uid})`}/>
      <path d="M8.3 32a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M8.3 32a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24 29h24a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-24a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#b${uid})`}/>
      <path d="M24 29h24a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-24a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M24 29h24a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-24a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="third">
      <path d="M8.3 48a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0Z" fill={`url(#c${uid})`}/>
      <path d="M8.3 48a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M8.3 48a3.7 3.7 0 1 0 7.4 0a3.7 3.7 0 1 0 -7.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24 45h21a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-21a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#b${uid})`}/>
      <path d="M24 45h21a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-21a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M24 45h21a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-21a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

