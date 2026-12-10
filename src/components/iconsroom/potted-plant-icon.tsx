import { useId, type SVGProps } from "react";

// potted-plant — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PottedPlantIcon({ size = 32, hue = 150, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-potted-plant ${className}`}
      style={{ "--h": hue, "--h2": 30, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-potted-plant{overflow:visible}.ki-potted-plant *{transform-box:fill-box;transform-origin:center}.ki-potted-plant [transform]{transform-box:view-box;transform-origin:0 0}.ki-potted-plant .pp-pp{transform-origin:50% 100%}.ki-potted-plant .pp-l1{transform-box:view-box;transform-origin:30px 36px}.ki-potted-plant .pp-l2{transform-box:view-box;transform-origin:34px 36px}.ki-potted-plant .pp-l3{transform-box:view-box;transform-origin:30.5px 35px}.ki-potted-plant .pp-nw{transform-box:view-box;transform-origin:34px 35px;transform:scale(.32) rotate(-28deg)}.ki-potted-plant:hover .pp-pp,.ki-potted-plant.ki-on .pp-pp{animation:ki-potted-plant-pot 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-potted-plant:hover .pp-nw,.ki-potted-plant.ki-on .pp-nw{animation:ki-potted-plant-grow 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-potted-plant:hover .pp-l1,.ki-potted-plant.ki-on .pp-l1{animation:ki-potted-plant-sp1 1300ms cubic-bezier(.45,0,.25,1) 60ms;animation-fill-mode:both}.ki-potted-plant:hover .pp-l2,.ki-potted-plant.ki-on .pp-l2{animation:ki-potted-plant-sp2 1300ms cubic-bezier(.45,0,.25,1) 60ms;animation-fill-mode:both}.ki-potted-plant:hover .pp-l3,.ki-potted-plant.ki-on .pp-l3{animation:ki-potted-plant-sp3 1300ms cubic-bezier(.45,0,.25,1) 100ms;animation-fill-mode:both}.ki-potted-plant:hover .sh,.ki-potted-plant.ki-on .sh{animation:ki-potted-plant-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-potted-plant-pot{0%,100%{transform:none}12%{transform:scale(1.07,.91)}30%{transform:scale(.97,1.05)}46%{transform:scale(1.02,.98)}62%{transform:none}}@keyframes ki-potted-plant-grow{0%{transform:scale(.32) rotate(-28deg)}12%{transform:scale(.26) rotate(-34deg)}40%{transform:scale(1.14) rotate(7deg)}54%{transform:scale(.94) rotate(-3deg)}68%{transform:scale(1.03) rotate(1deg)}82%,100%{transform:none}}@keyframes ki-potted-plant-sp1{0%,100%{transform:none}14%{transform:rotate(4deg)}38%{transform:rotate(-9deg)}54%{transform:rotate(4deg)}70%{transform:rotate(-1.5deg)}}@keyframes ki-potted-plant-sp2{0%,100%{transform:none}14%{transform:rotate(-4deg)}38%{transform:rotate(9deg)}54%{transform:rotate(-4deg)}70%{transform:rotate(1.5deg)}}@keyframes ki-potted-plant-sp3{0%,100%{transform:none}14%{transform:rotate(3deg)}38%{transform:rotate(-7deg)}54%{transform:rotate(3deg)}70%{transform:rotate(-1deg)}}@keyframes ki-potted-plant-shd{0%,100%{transform:none}12%{transform:scaleX(1.08)}30%{transform:scaleX(.95)}}@media (prefers-reduced-motion:reduce){.ki-potted-plant *{animation:none!important}}`}</style>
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
      <g className="pp-pp">
      <path d="M20.75 32.5h22.5a2.75 2.75 0 0 1 2.75 2.75v0a2.75 2.75 0 0 1 -2.75 2.75h-22.5a2.75 2.75 0 0 1 -2.75 -2.75v0a2.75 2.75 0 0 1 2.75 -2.75Z" style={{ fill: "oklch(.36 .05 50)" }}/>
      <g className="pp-l3">
      <path d="M30.5 35C35.44 27.69 29.86 15.38 22 9.5C19.24 18.92 22.16 32.11 30.5 35Z" fill={`url(#d${uid})`}/>
      <path d="M30.5 35C35.44 27.69 29.86 15.38 22 9.5C19.24 18.92 22.16 32.11 30.5 35Z" fill={`url(#s${uid})`}/>
      <path d="M30.5 35C35.44 27.69 29.86 15.38 22 9.5C19.24 18.92 22.16 32.11 30.5 35Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30.5 35L23.19 13.07" style={{ stroke: "oklch(.9 .1 var(--h))" }} strokeOpacity=".6" strokeWidth="1.1" strokeLinecap="round"/>
      </g>
      <g className="pp-l1">
      <path d="M30 36C30.63 26.27 19.71 21.2 10 23C12.29 32.6 21.37 40.53 30 36Z" fill={`url(#b${uid})`}/>
      <path d="M30 36C30.63 26.27 19.71 21.2 10 23C12.29 32.6 21.37 40.53 30 36Z" fill={`url(#s${uid})`}/>
      <path d="M30 36C30.63 26.27 19.71 21.2 10 23C12.29 32.6 21.37 40.53 30 36Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30 36L12.8 24.82" style={{ stroke: "oklch(.9 .1 var(--h))" }} strokeOpacity=".6" strokeWidth="1.1" strokeLinecap="round"/>
      <path d="M22.03 27.75A3.5 1.1 30 1 0 15.97 24.25A3.5 1.1 30 1 0 22.03 27.75Z" fill="#fff" opacity="0.7"/>
      </g>
      <g className="pp-l2">
      <path d="M34 36C42.87 40.16 51.9 31.77 54 22C44.1 20.63 33.13 26.24 34 36Z" fill={`url(#b${uid})`}/>
      <path d="M34 36C42.87 40.16 51.9 31.77 54 22C44.1 20.63 33.13 26.24 34 36Z" fill={`url(#s${uid})`}/>
      <path d="M34 36C42.87 40.16 51.9 31.77 54 22C44.1 20.63 33.13 26.24 34 36Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M34 36L51.2 23.96" style={{ stroke: "oklch(.9 .1 var(--h))" }} strokeOpacity=".6" strokeWidth="1.1" strokeLinecap="round"/>
      <path d="M44.6 26A3 1 -30 1 0 39.4 29A3 1 -30 1 0 44.6 26Z" fill="#fff" opacity="0.55"/>
      </g>
      <g className="pp-nw">
      <path d="M34 35C42.74 32.29 45.31 19.33 42 10C33.89 15.67 28.46 27.71 34 35Z" fill={`url(#b${uid})`}/>
      <path d="M34 35C42.74 32.29 45.31 19.33 42 10C33.89 15.67 28.46 27.71 34 35Z" fill={`url(#s${uid})`}/>
      <path d="M34 35C42.74 32.29 45.31 19.33 42 10C33.89 15.67 28.46 27.71 34 35Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M34 35C42.74 32.29 45.31 19.33 42 10C33.89 15.67 28.46 27.71 34 35Z" style={{ fill: "oklch(.92 .17 118)" }} opacity=".42"/>
      <path d="M34 35L40.88 13.5" style={{ stroke: "oklch(.9 .1 var(--h))" }} strokeOpacity=".6" strokeWidth="1.1" strokeLinecap="round"/>
      <path d="M36.89 21.56A2.6 1 -70 1 0 35.11 26.44A2.6 1 -70 1 0 36.89 21.56Z" fill="#fff" opacity="0.7"/>
      </g>
      <path d="M18 41H46L43.3 53.8A3 3 0 0 1 40.4 56.2H23.6A3 3 0 0 1 20.7 53.8Z" fill={`url(#c${uid})`}/>
      <path d="M18 41H46L43.3 53.8A3 3 0 0 1 40.4 56.2H23.6A3 3 0 0 1 20.7 53.8Z" fill={`url(#s${uid})`}/>
      <path d="M18 41H46L43.3 53.8A3 3 0 0 1 40.4 56.2H23.6A3 3 0 0 1 20.7 53.8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.3 42.2H45.7L45.3 44.4H18.7Z" fill="#000" opacity=".13"/>
      <path d="M18.75 35h26.5a3.75 3.75 0 0 1 3.75 3.75v0a3.75 3.75 0 0 1 -3.75 3.75h-26.5a3.75 3.75 0 0 1 -3.75 -3.75v0a3.75 3.75 0 0 1 3.75 -3.75Z" fill={`url(#c${uid})`}/>
      <path d="M18.75 35h26.5a3.75 3.75 0 0 1 3.75 3.75v0a3.75 3.75 0 0 1 -3.75 3.75h-26.5a3.75 3.75 0 0 1 -3.75 -3.75v0a3.75 3.75 0 0 1 3.75 -3.75Z" fill={`url(#s${uid})`}/>
      <path d="M18.75 35h26.5a3.75 3.75 0 0 1 3.75 3.75v0a3.75 3.75 0 0 1 -3.75 3.75h-26.5a3.75 3.75 0 0 1 -3.75 -3.75v0a3.75 3.75 0 0 1 3.75 -3.75Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23.4 37.4A3.4 1 0 1 0 16.6 37.4A3.4 1 0 1 0 23.4 37.4Z" fill="#fff" opacity="0.75"/>
      <path d="M24.1 47.08A1.1 3.6 4 1 0 21.9 46.92A1.1 3.6 4 1 0 24.1 47.08Z" fill="#fff" opacity="0.5"/>
      </g>
    </svg>
  );
}

