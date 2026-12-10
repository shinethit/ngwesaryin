import { useId, type SVGProps } from "react";

// cursor-click — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CursorClickIcon({ size = 32, hue = 245, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-cursor-click ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-cursor-click{overflow:visible}.ki-cursor-click *{transform-box:fill-box;transform-origin:center}.ki-cursor-click [transform]{transform-box:view-box;transform-origin:0 0}.ki-cursor-click:hover .pointer,.ki-cursor-click.ki-on .pointer{animation:ki-cursor-click-pointer 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-cursor-click:hover .rays,.ki-cursor-click.ki-on .rays{animation:ki-cursor-click-rays 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-cursor-click-pointer{0%,100%{transform:none}12%{transform:translate(2px,2px)}35%{transform:translate(-4px,-4px) scale(0.92,0.92)}54%{transform:translate(1px,1px)}74%{transform:scale(1.02,1.02)}}@keyframes ki-cursor-click-rays{0%,100%{transform:none}12%{transform:scale(0.92,0.92)}34%{transform:scale(1.2,1.2)}52%{transform:scale(0.96,0.96)}72%{transform:scale(1.03,1.03)}}@media (prefers-reduced-motion:reduce){.ki-cursor-click *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <g className="rays">
      <path d="M10 9 7 6M20 9l1-5M8 20l-5 1" fill="none" stroke="#e6a441" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="pointer">
      <path d="M14 15q-1-3 2-2l34 23q2 2-1 3l-14 1 7 11-6 4-8-13-8 8q-2 2-2-1Z" fill={`url(#b${uid})`}/>
      <path d="M14 15q-1-3 2-2l34 23q2 2-1 3l-14 1 7 11-6 4-8-13-8 8q-2 2-2-1Z" fill={`url(#s${uid})`}/>
      <path d="M14 15q-1-3 2-2l34 23q2 2-1 3l-14 1 7 11-6 4-8-13-8 8q-2 2-2-1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

