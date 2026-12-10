import { useId, type SVGProps } from "react";

// trash — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function TrashIcon({ size = 32, hue = 18, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-trash ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-trash{overflow:visible}.ki-trash *{transform-box:fill-box;transform-origin:center}.ki-trash [transform]{transform-box:view-box;transform-origin:0 0}.ki-trash .ld{transform-origin:12% 100%}.ki-trash .cn{transform-origin:50% 100%}.ki-trash .pb{opacity:0}.ki-trash:hover .ld,.ki-trash.ki-on .ld{animation:ki-trash-lid 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-trash:hover .pb,.ki-trash.ki-on .pb{animation:ki-trash-ball 1200ms cubic-bezier(.5,0,.8,.4);animation-fill-mode:both}.ki-trash:hover .cn,.ki-trash.ki-on .cn{animation:ki-trash-can 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-trash-lid{0%,100%{transform:none}10%{transform:translateY(1px)}26%{transform:translate(-1px,-7px) rotate(-22deg)}36%,56%{transform:translate(-1px,-6px) rotate(-18deg)}70%{transform:translateY(0) rotate(3deg)}82%{transform:rotate(-1deg)}}@keyframes ki-trash-ball{0%,24%{opacity:0;transform:translateY(-10px)}30%{opacity:1;transform:translateY(-10px)}54%{opacity:1;transform:translateY(22px) scale(.9,1.1)}55%,100%{opacity:0;transform:translateY(22px)}}@keyframes ki-trash-can{0%,52%,100%{transform:none}60%{transform:scale(1.06,.92)}70%{transform:scale(.98,1.03)}80%{transform:scale(1.01,.99)}}@media (prefers-reduced-motion:reduce){.ki-trash *{animation:none!important}}`}</style>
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
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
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
      <ellipse cx="33.5" cy="59" rx="18" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="9.3" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="pb">
      <path d="M30.5 8a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" fill={`url(#w${uid})`}/>
      <path d="M30.5 8a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" fill={`url(#s${uid})`}/>
      <path d="M30.5 8a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="cn">
      <path d="M15 23h34l-2.6 29.6a5 5 0 0 1-5 4.4H22.6a5 5 0 0 1-5-4.4z" fill={`url(#b${uid})`}/>
      <path d="M15 23h34l-2.6 29.6a5 5 0 0 1-5 4.4H22.6a5 5 0 0 1-5-4.4z" fill={`url(#s${uid})`}/>
      <path d="M15 23h34l-2.6 29.6a5 5 0 0 1-5 4.4H22.6a5 5 0 0 1-5-4.4z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25 30v19M32 30v19M39 30v19" stroke="#fff" strokeOpacity=".45" strokeWidth="2.4" strokeLinecap="round"/>
      <path d="M21.4 30.1A1.4 6 4 1 0 18.6 29.9A1.4 6 4 1 0 21.4 30.1Z" fill="#fff" opacity="0.6"/>
      </g>
      <g className="ld">
      <path d="M29.5 9h5a3.5 3.5 0 0 1 3.5 3.5v0a3.5 3.5 0 0 1 -3.5 3.5h-5a3.5 3.5 0 0 1 -3.5 -3.5v0a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#mr${uid})`}/>
      <path d="M29.5 9h5a3.5 3.5 0 0 1 3.5 3.5v0a3.5 3.5 0 0 1 -3.5 3.5h-5a3.5 3.5 0 0 1 -3.5 -3.5v0a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#s${uid})`}/>
      <path d="M29.5 9h5a3.5 3.5 0 0 1 3.5 3.5v0a3.5 3.5 0 0 1 -3.5 3.5h-5a3.5 3.5 0 0 1 -3.5 -3.5v0a3.5 3.5 0 0 1 3.5 -3.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14 15h36a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-36a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" fill={`url(#m${uid})`}/>
      <path d="M14 15h36a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-36a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M14 15h36a4 4 0 0 1 4 4v0a4 4 0 0 1 -4 4h-36a4 4 0 0 1 -4 -4v0a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

