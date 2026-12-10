import { useId, type SVGProps } from "react";

// folder — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function FolderIcon({ size = 32, hue = 68, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-folder ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-folder{overflow:visible}.ki-folder *{transform-box:fill-box;transform-origin:center}.ki-folder [transform]{transform-box:view-box;transform-origin:0 0}.ki-folder .fr{transform-origin:50% 100%}.ki-folder .fd{transform-origin:50% 100%}.ki-folder:hover .fd,.ki-folder.ki-on .fd{animation:ki-folder-fd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-folder:hover .fr,.ki-folder.ki-on .fr{animation:ki-folder-fr 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-folder:hover .pp,.ki-folder.ki-on .pp{animation:ki-folder-pp 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-folder:hover .sh,.ki-folder.ki-on .sh{animation:ki-folder-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-folder-fd{0%,100%{transform:none}10%{transform:scale(1.04,.94)}24%{transform:scale(.98,1.03)}38%{transform:none}76%{transform:scale(1.04,.95)}88%{transform:scale(.99,1.01)}}@keyframes ki-folder-fr{0%,100%{transform:none}10%{transform:scaleY(1.02)}30%{transform:scale(1.06,.52)}42%{transform:scale(1.05,.6)}54%,60%{transform:scale(1.05,.56)}74%{transform:scaleY(1.05)}86%{transform:scaleY(.98)}}@keyframes ki-folder-pp{0%,100%{transform:none}12%{transform:translateY(1.5px)}34%{transform:translateY(-9px) rotate(-3deg)}46%{transform:translateY(-6px) rotate(1.5deg)}58%{transform:translateY(-7px) rotate(-.5deg)}74%{transform:none}}@keyframes ki-folder-shd{0%,100%{transform:none}10%{transform:scaleX(1.06)}76%{transform:scaleX(1.06)}}@media (prefers-reduced-motion:reduce){.ki-folder *{animation:none!important}}`}</style>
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
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <linearGradient id={`pd${uid}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#e9e2d3"/>
      <stop offset="1" stopColor="#c9bfab"/>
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
      <ellipse cx="33.5" cy="59" rx="24" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.02" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="fd">
      <path d="M8 18a5 5 0 0 1 5-5h11.5c1.6 0 3 .8 3.9 2l2.2 3H51a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" fill={`url(#d${uid})`}/>
      <path d="M8 18a5 5 0 0 1 5-5h11.5c1.6 0 3 .8 3.9 2l2.2 3H51a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" fill={`url(#s${uid})`}/>
      <path d="M8 18a5 5 0 0 1 5-5h11.5c1.6 0 3 .8 3.9 2l2.2 3H51a5 5 0 0 1 5 5v28a5 5 0 0 1-5 5H13a5 5 0 0 1-5-5z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="pp">
      <path d="M12.06 18.15L43.98 15.92L45.94 43.85L14.02 46.08Z" fill={`url(#pd${uid})`}/>
      <path d="M12.06 18.15L43.98 15.92L45.94 43.85L14.02 46.08Z" fill={`url(#s${uid})`}/>
      <path d="M12.06 18.15L43.98 15.92L45.94 43.85L14.02 46.08Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19.75 15.23L49.71 16.8L48.25 44.77L18.29 43.2Z" fill={`url(#p${uid})`}/>
      <path d="M19.75 15.23L49.71 16.8L48.25 44.77L18.29 43.2Z" fill={`url(#s${uid})`}/>
      <path d="M19.75 15.23L49.71 16.8L48.25 44.77L18.29 43.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24.48 20.49L41.46 21.38" style={{ stroke: "oklch(.62 .17 var(--h))" }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M24.22 25.48L44.2 26.53" style={{ stroke: "#cfc7b6" }} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M24.01 29.48L39.99 30.31" style={{ stroke: "#cfc7b6" }} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <g className="fr">
      <path d="M7 28a4 4 0 0 1 4-4h42a4 4 0 0 1 4 4l-1.6 23a5 5 0 0 1-5 4.6H13.6a5 5 0 0 1-5-4.6z" fill={`url(#b${uid})`}/>
      <path d="M7 28a4 4 0 0 1 4-4h42a4 4 0 0 1 4 4l-1.6 23a5 5 0 0 1-5 4.6H13.6a5 5 0 0 1-5-4.6z" fill={`url(#s${uid})`}/>
      <path d="M7 28a4 4 0 0 1 4-4h42a4 4 0 0 1 4 4l-1.6 23a5 5 0 0 1-5 4.6H13.6a5 5 0 0 1-5-4.6z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19.97 28.48A5 1.4 -6 1 0 10.03 29.52A5 1.4 -6 1 0 19.97 28.48Z" fill="#fff" opacity="0.75"/>
      <path d="M13.5 38.07A1 4 4 1 0 11.5 37.93A1 4 4 1 0 13.5 38.07Z" fill="#fff" opacity="0.45"/>
      </g>
      </g>
    </svg>
  );
}

