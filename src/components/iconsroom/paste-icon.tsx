import { useId, type SVGProps } from "react";

// paste — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PasteIcon({ size = 32, hue = 80, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-paste ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-paste{overflow:visible}.ki-paste *{transform-box:fill-box;transform-origin:center}.ki-paste [transform]{transform-box:view-box;transform-origin:0 0}.ki-paste .sheet{transform-box:view-box;transform-origin:26px 25px}.ki-paste:hover .sheet,.ki-paste.ki-on .sheet{animation:ki-paste-sheet 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-paste-sheet{0%,100%{transform:none}12%{transform:translate(1px,-3px)}34%{transform:translate(3px,-8px) rotate(5deg)}58%{transform:translate(0px,1px)}74%{transform:rotate(-2deg)}}@media (prefers-reduced-motion:reduce){.ki-paste *{animation:none!important}}`}</style>
      <defs>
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
      <linearGradient id={`o${uid}`} x1="0" y1="0" x2="1" y2=".3">
      <stop offset="0" stopColor="#d9a46c"/>
      <stop offset=".5" stopColor="#b47640"/>
      <stop offset="1" stopColor="#7f4c24"/>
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
      <path d="M17 10h25a6 6 0 0 1 6 6v32a6 6 0 0 1 -6 6h-25a6 6 0 0 1 -6 -6v-32a6 6 0 0 1 6 -6Z" fill={`url(#o${uid})`}/>
      <path d="M17 10h25a6 6 0 0 1 6 6v32a6 6 0 0 1 -6 6h-25a6 6 0 0 1 -6 -6v-32a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M17 10h25a6 6 0 0 1 6 6v32a6 6 0 0 1 -6 6h-25a6 6 0 0 1 -6 -6v-32a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24 7h11a3 3 0 0 1 3 3v3a3 3 0 0 1 -3 3h-11a3 3 0 0 1 -3 -3v-3a3 3 0 0 1 3 -3Z" fill={`url(#m${uid})`}/>
      <path d="M24 7h11a3 3 0 0 1 3 3v3a3 3 0 0 1 -3 3h-11a3 3 0 0 1 -3 -3v-3a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M24 7h11a3 3 0 0 1 3 3v3a3 3 0 0 1 -3 3h-11a3 3 0 0 1 -3 -3v-3a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="sheet">
      <path d="M24 20h26a4 4 0 0 1 4 4v27a4 4 0 0 1 -4 4h-26a4 4 0 0 1 -4 -4v-27a4 4 0 0 1 4 -4Z" fill={`url(#p${uid})`}/>
      <path d="M24 20h26a4 4 0 0 1 4 4v27a4 4 0 0 1 -4 4h-26a4 4 0 0 1 -4 -4v-27a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M24 20h26a4 4 0 0 1 4 4v27a4 4 0 0 1 -4 4h-26a4 4 0 0 1 -4 -4v-27a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M26 30h20M26 37h16M26 44h11" fill="none" stroke="#a69b8f" strokeWidth="2.6" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

