import { useId, type SVGProps } from "react";

// toggle — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ToggleIcon({ size = 32, hue = 148, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-toggle ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-toggle{overflow:visible}.ki-toggle *{transform-box:fill-box;transform-origin:center}.ki-toggle [transform]{transform-box:view-box;transform-origin:0 0}.ki-toggle .on{opacity:0}.ki-toggle:hover .kn,.ki-toggle.ki-on .kn{animation:ki-toggle-slide 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-toggle:hover .on,.ki-toggle.ki-on .on{animation:ki-toggle-fill 1200ms ease;animation-fill-mode:both}@keyframes ki-toggle-slide{0%,100%{transform:none}10%{transform:translateX(-1px) scale(.94,1.05)}27%{transform:translateX(18px) scale(1.22,.88)}38%{transform:translateX(26px) scale(.92,1.06)}48%,62%{transform:translateX(26px)}76%{transform:translateX(9px) scale(1.18,.90)}86%{transform:translateX(-.7px) scale(.95,1.04)}94%{transform:translateX(.4px)}}@keyframes ki-toggle-fill{0%,12%,92%,100%{opacity:0}38%,62%{opacity:1}}@media (prefers-reduced-motion:reduce){.ki-toggle *{animation:none!important}}`}</style>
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
      <radialGradient id={`k${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#f4f4f6" }}/>
      <stop offset="0.4" style={{ stopColor: "#d9dadf" }}/>
      <stop offset="0.78" style={{ stopColor: "#b3b5bd" }}/>
      <stop offset="0.92" style={{ stopColor: "#a2a4ad" }}/>
      <stop offset="1" style={{ stopColor: "#b8bac2" }}/>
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
      <ellipse cx="33.5" cy="52" rx="27" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="51.4" rx="14.88" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <path d="M19 19h26a14 14 0 0 1 14 14v0a14 14 0 0 1 -14 14h-26a14 14 0 0 1 -14 -14v0a14 14 0 0 1 14 -14Z" fill={`url(#k${uid})`}/>
      <path d="M19 19h26a14 14 0 0 1 14 14v0a14 14 0 0 1 -14 14h-26a14 14 0 0 1 -14 -14v0a14 14 0 0 1 14 -14Z" fill={`url(#s${uid})`}/>
      <path d="M19 19h26a14 14 0 0 1 14 14v0a14 14 0 0 1 -14 14h-26a14 14 0 0 1 -14 -14v0a14 14 0 0 1 14 -14Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="on">
      <path d="M19 19h26a14 14 0 0 1 14 14v0a14 14 0 0 1 -14 14h-26a14 14 0 0 1 -14 -14v0a14 14 0 0 1 14 -14Z" fill={`url(#b${uid})`}/>
      <path d="M19 19h26a14 14 0 0 1 14 14v0a14 14 0 0 1 -14 14h-26a14 14 0 0 1 -14 -14v0a14 14 0 0 1 14 -14Z" fill={`url(#s${uid})`}/>
      <path d="M19 19h26a14 14 0 0 1 14 14v0a14 14 0 0 1 -14 14h-26a14 14 0 0 1 -14 -14v0a14 14 0 0 1 14 -14Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="kn">
      <path d="M8.5 33a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z" fill={`url(#w${uid})`}/>
      <path d="M8.5 33a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z" fill={`url(#s${uid})`}/>
      <path d="M8.5 33a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.45 26.44A3.6 2 -35 1 0 12.55 30.56A3.6 2 -35 1 0 18.45 26.44Z" fill="#fff" opacity="0.9"/>
      </g>
    </svg>
  );
}

