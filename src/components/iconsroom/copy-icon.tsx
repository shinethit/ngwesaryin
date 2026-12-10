import { useId, type SVGProps } from "react";

// copy — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CopyIcon({ size = 32, hue = 236, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-copy ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-copy{overflow:visible}.ki-copy *{transform-box:fill-box;transform-origin:center}.ki-copy [transform]{transform-box:view-box;transform-origin:0 0}.ki-copy:hover .front,.ki-copy.ki-on .front{animation:ki-copy-front 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-copy:hover .back,.ki-copy.ki-on .back{animation:ki-copy-back 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-copy-front{0%,100%{transform:none}12%{transform:translate(-0.64px,-0.48px)}38%{transform:translate(4px,3px)}58%{transform:translate(3.36px,2.52px)}78%{transform:translate(-0.36px,-0.27px)}}@keyframes ki-copy-back{0%,100%{transform:none}12%{transform:translate(0.48px,0.32px)}38%{transform:translate(-3px,-2px)}58%{transform:translate(-2.52px,-1.68px)}78%{transform:translate(0.27px,0.18px)}}@media (prefers-reduced-motion:reduce){.ki-copy *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <g className="back">
      <path d="M13 9h24a5 5 0 0 1 5 5v28a5 5 0 0 1 -5 5h-24a5 5 0 0 1 -5 -5v-28a5 5 0 0 1 5 -5Z" fill={`url(#b${uid})`}/>
      <path d="M13 9h24a5 5 0 0 1 5 5v28a5 5 0 0 1 -5 5h-24a5 5 0 0 1 -5 -5v-28a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M13 9h24a5 5 0 0 1 5 5v28a5 5 0 0 1 -5 5h-24a5 5 0 0 1 -5 -5v-28a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="front">
      <path d="M25 18h25a5 5 0 0 1 5 5v28a5 5 0 0 1 -5 5h-25a5 5 0 0 1 -5 -5v-28a5 5 0 0 1 5 -5Z" fill={`url(#p${uid})`}/>
      <path d="M25 18h25a5 5 0 0 1 5 5v28a5 5 0 0 1 -5 5h-25a5 5 0 0 1 -5 -5v-28a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M25 18h25a5 5 0 0 1 5 5v28a5 5 0 0 1 -5 5h-25a5 5 0 0 1 -5 -5v-28a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27 29h20M27 36h17M27 43h12" fill="none" stroke="#9aaabd" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

