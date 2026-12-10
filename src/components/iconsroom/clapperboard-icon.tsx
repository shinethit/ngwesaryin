import { useId, type SVGProps } from "react";

// clapperboard — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ClapperboardIcon({ size = 32, hue = 48, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-clapperboard ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-clapperboard{overflow:visible}.ki-clapperboard *{transform-box:fill-box;transform-origin:center}.ki-clapperboard [transform]{transform-box:view-box;transform-origin:0 0}.ki-clapperboard .bd{transform-origin:50% 100%}.ki-clapperboard .tp{transform-origin:0% 100%}.ki-clapperboard .fx{opacity:0;transform-origin:0% 100%}.ki-clapperboard:hover .tp,.ki-clapperboard.ki-on .tp{animation:ki-clapperboard-tp 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-clapperboard:hover .bd,.ki-clapperboard.ki-on .bd{animation:ki-clapperboard-bd 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-clapperboard:hover .fx,.ki-clapperboard.ki-on .fx{animation:ki-clapperboard-fx 1100ms linear;animation-fill-mode:both}.ki-clapperboard:hover .sh,.ki-clapperboard.ki-on .sh{animation:ki-clapperboard-shd 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-clapperboard-tp{0%,100%{transform:none}10%{transform:rotate(-3deg)}34%{transform:rotate(-17deg)}44%{transform:rotate(-18deg);animation-timing-function:cubic-bezier(.7,0,1,.6)}52%{transform:rotate(1.5deg)}60%{transform:rotate(-3deg)}70%{transform:rotate(.8deg)}80%{transform:none}}@keyframes ki-clapperboard-bd{0%,100%{transform:none}10%{transform:scale(.98,1.02)}44%{transform:translateY(-1px) scale(.99,1.01);animation-timing-function:cubic-bezier(.7,0,1,.6)}53%{transform:scale(1.06,.92)}63%{transform:scale(.98,1.03)}74%{transform:scale(1.01,.99)}}@keyframes ki-clapperboard-fx{0%,50%{opacity:0;transform:scale(.5)}55%{opacity:1;transform:none}76%,100%{opacity:0;transform:scale(1.25)}}@keyframes ki-clapperboard-shd{0%,100%{transform:none}44%{transform:scaleX(.96)}53%{transform:scaleX(1.08)}}@media (prefers-reduced-motion:reduce){.ki-clapperboard *{animation:none!important}}`}</style>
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
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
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
      <clipPath id={`cp${uid}`}>
      <path d="M10 14h44a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-44a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2Z"/>
      </clipPath>
      <clipPath id={`cp2${uid}`}>
      <path d="M10 22.5h44a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-44a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2Z"/>
      </clipPath>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="24" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.02" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="fx">
      <path d="M46 9.5l1.2-4M51.5 11l3-3.2M55.5 15.5l4-1.6" stroke={`url(#b${uid})`} strokeWidth="2" strokeLinecap="round"/>
      </g>
      <g className="bd">
      <path d="M13 28.5h38a5 5 0 0 1 5 5v18.5a5 5 0 0 1 -5 5h-38a5 5 0 0 1 -5 -5v-18.5a5 5 0 0 1 5 -5Z" fill={`url(#q${uid})`}/>
      <path d="M13 28.5h38a5 5 0 0 1 5 5v18.5a5 5 0 0 1 -5 5h-38a5 5 0 0 1 -5 -5v-18.5a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M13 28.5h38a5 5 0 0 1 5 5v18.5a5 5 0 0 1 -5 5h-38a5 5 0 0 1 -5 -5v-18.5a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14 37h36M14 44.5h15M35 44.5h15M14 51.5h36" stroke="#fff" strokeOpacity=".32" strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M18.5 33A4 0.9 0 1 0 10.5 33A4 0.9 0 1 0 18.5 33Z" fill="#fff" opacity="0.35"/>
      <path d="M10 22.5h44a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-44a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2Z" fill={`url(#b${uid})`}/>
      <g clipPath={`url(#cp2${uid})`}>
      <path d="M7.5 22.5h5.5l-5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      <path d="M18.5 22.5h5.5l-5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      <path d="M29.5 22.5h5.5l-5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      <path d="M40.5 22.5h5.5l-5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      <path d="M51.5 22.5h5.5l-5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      <path d="M62.5 22.5h5.5l-5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      </g>
      <path d="M10 22.5h44a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-44a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M10 22.5h44a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-44a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="tp">
      <path d="M10 14h44a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-44a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2Z" fill={`url(#b${uid})`}/>
      <g clipPath={`url(#cp${uid})`}>
      <path d="M2 14h5.5l5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      <path d="M13 14h5.5l5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      <path d="M24 14h5.5l5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      <path d="M35 14h5.5l5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      <path d="M46 14h5.5l5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      <path d="M57 14h5.5l5.5 8h-5.5z" fill={`url(#q${uid})`}/>
      </g>
      <path d="M10 14h44a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-44a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M10 14h44a2 2 0 0 1 2 2v4a2 2 0 0 1 -2 2h-44a2 2 0 0 1 -2 -2v-4a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17 16A3 0.9 0 1 0 11 16A3 0.9 0 1 0 17 16Z" fill="#fff" opacity="0.7"/>
      </g>
      <path d="M7.8 22.2a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M7.8 22.2a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M7.8 22.2a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

