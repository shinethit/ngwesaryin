import { useId, type SVGProps } from "react";

// camera — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CameraIcon({ size = 32, hue = 235, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-camera ${className}`}
      style={{ "--h": hue, "--h2": 8, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-camera{overflow:visible}.ki-camera *{transform-box:fill-box;transform-origin:center}.ki-camera [transform]{transform-box:view-box;transform-origin:0 0}.ki-camera .fx{opacity:0}.ki-camera .bt{transform-origin:50% 100%}.ki-camera:hover .cm,.ki-camera.ki-on .cm{animation:ki-camera-cm 1000ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-camera:hover .bt,.ki-camera.ki-on .bt{animation:ki-camera-bt 1000ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-camera:hover .ir,.ki-camera.ki-on .ir{animation:ki-camera-ir 1000ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-camera:hover .fx,.ki-camera.ki-on .fx{animation:ki-camera-fx 1000ms ease-out;animation-fill-mode:both}@keyframes ki-camera-cm{0%,100%{transform:none}10%{transform:scale(.96,1.02)}30%{transform:scale(1.05,.96)}46%{transform:scale(.99,1.01)}}@keyframes ki-camera-bt{0%,100%{transform:none}10%,22%{transform:scaleY(.4)}}@keyframes ki-camera-ir{0%,100%{transform:none}22%{transform:scale(.35)}40%{transform:scale(1.08)}56%{transform:none}}@keyframes ki-camera-fx{0%,22%{opacity:0}26%{opacity:.55}55%,100%{opacity:0}}@media (prefers-reduced-motion:reduce){.ki-camera *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`d${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.82 0.0595 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.66 0.136 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.48 0.17 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.4 0.1615 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.48 0.14450000000000002 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`c${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.98 0.0595 var(--h2))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.87 0.136 var(--h2))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.68 0.17 var(--h2))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.6 0.1615 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.68 0.14450000000000002 var(--h2))" }}/>
      </radialGradient>
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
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
      <ellipse cx="33.5" cy="59" rx="25" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.64" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="cm">
      <path d="M24 12h10a4 4 0 0 1 4 4v2a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4v-2a4 4 0 0 1 4 -4Z" fill={`url(#m${uid})`}/>
      <path d="M24 12h10a4 4 0 0 1 4 4v2a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4v-2a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M24 12h10a4 4 0 0 1 4 4v2a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4v-2a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="bt">
      <path d="M45 13.5h3a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-3a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#c${uid})`}/>
      <path d="M45 13.5h3a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-3a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M45 13.5h3a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-3a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M16 18h32a10 10 0 0 1 10 10v16a10 10 0 0 1 -10 10h-32a10 10 0 0 1 -10 -10v-16a10 10 0 0 1 10 -10Z" fill={`url(#q${uid})`}/>
      <path d="M16 18h32a10 10 0 0 1 10 10v16a10 10 0 0 1 -10 10h-32a10 10 0 0 1 -10 -10v-16a10 10 0 0 1 10 -10Z" fill={`url(#s${uid})`}/>
      <path d="M16 18h32a10 10 0 0 1 10 10v16a10 10 0 0 1 -10 10h-32a10 10 0 0 1 -10 -10v-16a10 10 0 0 1 10 -10Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16 18h32a10 10 0 0 1 10 10v1H6v-1a10 10 0 0 1 10-10z" fill={`url(#m${uid})`}/>
      <path d="M16 18h32a10 10 0 0 1 10 10v1H6v-1a10 10 0 0 1 10-10z" fill={`url(#s${uid})`}/>
      <path d="M16 18h32a10 10 0 0 1 10 10v1H6v-1a10 10 0 0 1 10-10z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17.5 37a14.5 14.5 0 1 0 29 0a14.5 14.5 0 1 0 -29 0Z" fill={`url(#mr${uid})`}/>
      <path d="M17.5 37a14.5 14.5 0 1 0 29 0a14.5 14.5 0 1 0 -29 0Z" fill={`url(#s${uid})`}/>
      <path d="M17.5 37a14.5 14.5 0 1 0 29 0a14.5 14.5 0 1 0 -29 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M21.5 37a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z" fill={`url(#b${uid})`}/>
      <path d="M21.5 37a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z" fill={`url(#s${uid})`}/>
      <path d="M21.5 37a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="ir">
      <path d="M26 37a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#d${uid})`}/>
      <path d="M26 37a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#s${uid})`}/>
      <path d="M26 37a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M30.46 31.28A3 1.8 -35 1 0 25.54 34.72A3 1.8 -35 1 0 30.46 31.28Z" fill="#fff" opacity="0.95"/>
      <path d="M38.3 42A1.3 1.3 0 1 0 35.7 42A1.3 1.3 0 1 0 38.3 42Z" fill="#fff" opacity="0.5"/>
      <path d="M47.8 23.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" fill={`url(#c${uid})`}/>
      <path d="M47.8 23.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M47.8 23.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path className="fx" d="M2 36a30 30 0 1 0 60 0a30 30 0 1 0 -60 0Z" fill="#fff"/>
    </svg>
  );
}

