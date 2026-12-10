import { useId, type SVGProps } from "react";

// message-plus — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MessagePlusIcon({ size = 32, hue = 164, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-message-plus ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-message-plus{overflow:visible}.ki-message-plus *{transform-box:fill-box;transform-origin:center}.ki-message-plus [transform]{transform-box:view-box;transform-origin:0 0}.ki-message-plus:hover .plus,.ki-message-plus.ki-on .plus{animation:ki-message-plus-plus 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-message-plus-plus{0%,100%{transform:none}12%{transform:scale(0.85,0.85)}34%{transform:scale(1.24,1.24) rotate(6deg)}56%{transform:scale(0.96,0.96)}75%{transform:scale(1.02,1.02)}}@media (prefers-reduced-motion:reduce){.ki-message-plus *{animation:none!important}}`}</style>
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
      <path d="M7 20q0-8 9-8h31q9 0 9 9v16q0 9-9 9H28L15 55l1-9q-9 0-9-9Z" fill={`url(#b${uid})`}/>
      <path d="M7 20q0-8 9-8h31q9 0 9 9v16q0 9-9 9H28L15 55l1-9q-9 0-9-9Z" fill={`url(#s${uid})`}/>
      <path d="M7 20q0-8 9-8h31q9 0 9 9v16q0 9-9 9H28L15 55l1-9q-9 0-9-9Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="plus">
      <path d="M23 31.8L41 31.8A2.8 2.8 0 0 0 41 26.2L23 26.2A2.8 2.8 0 0 0 23 31.8Z" fill={`url(#w${uid})`}/>
      <path d="M23 31.8L41 31.8A2.8 2.8 0 0 0 41 26.2L23 26.2A2.8 2.8 0 0 0 23 31.8Z" fill={`url(#s${uid})`}/>
      <path d="M23 31.8L41 31.8A2.8 2.8 0 0 0 41 26.2L23 26.2A2.8 2.8 0 0 0 23 31.8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29.2 20L29.2 38A2.8 2.8 0 0 0 34.8 38L34.8 20A2.8 2.8 0 0 0 29.2 20Z" fill={`url(#w${uid})`}/>
      <path d="M29.2 20L29.2 38A2.8 2.8 0 0 0 34.8 38L34.8 20A2.8 2.8 0 0 0 29.2 20Z" fill={`url(#s${uid})`}/>
      <path d="M29.2 20L29.2 38A2.8 2.8 0 0 0 34.8 38L34.8 20A2.8 2.8 0 0 0 29.2 20Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

