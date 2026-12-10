import { useId, type SVGProps } from "react";

// pencil — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PencilIcon({ size = 32, hue = 92, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-pencil ${className}`}
      style={{ "--h": hue, "--h2": 10, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-pencil{overflow:visible}.ki-pencil *{transform-box:fill-box;transform-origin:center}.ki-pencil [transform]{transform-box:view-box;transform-origin:0 0}.ki-pencil .pc{transform-origin:2% 98%}.ki-pencil .sq{stroke-dasharray:1}.ki-pencil .pa{transform-origin:50% 100%}.ki-pencil:hover .pc,.ki-pencil.ki-on .pc{animation:ki-pencil-pc 1400ms linear;animation-fill-mode:both}.ki-pencil:hover .sq,.ki-pencil.ki-on .sq{animation:ki-pencil-sq 1400ms linear;animation-fill-mode:both}.ki-pencil:hover .pa,.ki-pencil.ki-on .pa{animation:ki-pencil-pa 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-pencil-pc{0%{transform:none}9%{transform:translate(-2px,-5px) rotate(-6deg)}20%{transform:translate(0,0) rotate(0)}27%{transform:translate(3px,-3.5px) rotate(-2deg)}34%{transform:translate(6px,0) rotate(1deg)}41%{transform:translate(9px,3.5px) rotate(2deg)}48%{transform:translate(12px,0) rotate(-1deg)}55%{transform:translate(15px,-3.5px) rotate(-2deg)}62%{transform:translate(18px,0) rotate(1deg)}69%{transform:translate(21px,3.5px) rotate(2deg)}76%{transform:translate(24px,0)}86%{transform:translate(12px,-6px) rotate(-7deg)}94%{transform:translate(-1px,.5px) rotate(1deg)}100%{transform:none}}@keyframes ki-pencil-sq{0%,20%{stroke-dashoffset:1}76%,100%{stroke-dashoffset:0}}@keyframes ki-pencil-pa{0%,100%{transform:none}20%{transform:scale(1.02,.96)}30%{transform:none}94%{transform:scale(1.01,.98)}}@media (prefers-reduced-motion:reduce){.ki-pencil *{animation:none!important}}`}</style>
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
      <ellipse cx="29.5" cy="59" rx="24" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="28.8" cy="58.4" rx="13.02" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="pa">
      <path d="M7 40h40a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-40a3 3 0 0 1 -3 -3v-10a3 3 0 0 1 3 -3Z" fill={`url(#p${uid})`}/>
      <path d="M7 40h40a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-40a3 3 0 0 1 -3 -3v-10a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M7 40h40a3 3 0 0 1 3 3v10a3 3 0 0 1 -3 3h-40a3 3 0 0 1 -3 -3v-10a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12 43A3 0.8 0 1 0 6 43A3 0.8 0 1 0 12 43Z" fill="#fff" opacity="0.7"/>
      </g>
      <path className="sq" pathLength="1" d="M12 49q3-7 6 0t6 0t6 0t6 0" stroke="#3d3f47" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      <g className="pc">
      <path d="M17.49 39.53L35.17 21.86L42.94 29.63L25.27 47.31Z" fill="#000" opacity=".13"/>
      <path d="M12.14 48.86L15.89 37.33L23.67 45.11Z" fill={`url(#o${uid})`}/>
      <path d="M12.14 48.86L15.89 37.33L23.67 45.11Z" fill={`url(#s${uid})`}/>
      <path d="M12.14 48.86L15.89 37.33L23.67 45.11Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12 49L13.41 44.76L16.24 47.59Z" fill={`url(#q${uid})`}/>
      <path d="M12 49L13.41 44.76L16.24 47.59Z" fill={`url(#s${uid})`}/>
      <path d="M12 49L13.41 44.76L16.24 47.59Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15.61 37.62L33.57 19.66L41.34 27.43L23.38 45.39Z" fill={`url(#b${uid})`}/>
      <path d="M15.61 37.62L33.57 19.66L41.34 27.43L23.38 45.39Z" fill={`url(#s${uid})`}/>
      <path d="M15.61 37.62L33.57 19.66L41.34 27.43L23.38 45.39Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20.84 42.85L38.8 24.89L41.34 27.43L23.38 45.39Z" fill={`url(#d${uid})`} opacity=".75"/>
      <path d="M17.37 37.4L33.64 21.14L34.77 22.27L18.51 38.53Z" fill="#fff" opacity=".5"/>
      <path d="M33 19.66L36.82 15.84L45.16 24.18L41.34 28Z" fill={`url(#m${uid})`}/>
      <path d="M33 19.66L36.82 15.84L45.16 24.18L41.34 28Z" fill={`url(#s${uid})`}/>
      <path d="M33 19.66L36.82 15.84L45.16 24.18L41.34 28Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M34.27 18.38L42.62 26.73M35.55 17.11L43.89 25.45" stroke="#000" strokeOpacity=".28" strokeWidth=".8"/>
      <path d="M36.96 16.26L39.65 13.57L42.26 13.64L47.36 18.74L47.43 21.35L44.74 24.04Z" fill={`url(#c${uid})`}/>
      <path d="M36.96 16.26L39.65 13.57L42.26 13.64L47.36 18.74L47.43 21.35L44.74 24.04Z" fill={`url(#s${uid})`}/>
      <path d="M36.96 16.26L39.65 13.57L42.26 13.64L47.36 18.74L47.43 21.35L44.74 24.04Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29.25 26.66A6 1 -45 1 0 20.77 35.14A6 1 -45 1 0 29.25 26.66Z" fill="#fff" opacity="0.85"/>
      </g>
    </svg>
  );
}

