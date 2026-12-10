import { useId, type SVGProps } from "react";

// train — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function TrainIcon({ size = 32, hue = 242, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-train ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-train{overflow:visible}.ki-train *{transform-box:fill-box;transform-origin:center}.ki-train [transform]{transform-box:view-box;transform-origin:0 0}.ki-train .cab{transform-box:view-box;transform-origin:32px 48px}.ki-train:hover .cab,.ki-train.ki-on .cab{animation:ki-train-cab 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-train-cab{0%,100%{transform:none}12%{transform:translate(0px,-1px)}36%{transform:scale(1.1,1.06) translate(0px,1px)}55%{transform:rotate(-2deg)}74%{transform:rotate(1deg)}}@media (prefers-reduced-motion:reduce){.ki-train *{animation:none!important}}`}</style>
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
      <path d="M22 46l-7 10m27-10 7 10M20 52h24" fill="none" stroke="#606775" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="cab">
      <path d="M22 7h20a9 9 0 0 1 9 9v24a9 9 0 0 1 -9 9h-20a9 9 0 0 1 -9 -9v-24a9 9 0 0 1 9 -9Z" fill={`url(#b${uid})`}/>
      <path d="M22 7h20a9 9 0 0 1 9 9v24a9 9 0 0 1 -9 9h-20a9 9 0 0 1 -9 -9v-24a9 9 0 0 1 9 -9Z" fill={`url(#s${uid})`}/>
      <path d="M22 7h20a9 9 0 0 1 9 9v24a9 9 0 0 1 -9 9h-20a9 9 0 0 1 -9 -9v-24a9 9 0 0 1 9 -9Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M21 14h22a4 4 0 0 1 4 4v9a4 4 0 0 1 -4 4h-22a4 4 0 0 1 -4 -4v-9a4 4 0 0 1 4 -4Z" fill={`url(#q${uid})`}/>
      <path d="M21 14h22a4 4 0 0 1 4 4v9a4 4 0 0 1 -4 4h-22a4 4 0 0 1 -4 -4v-9a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M21 14h22a4 4 0 0 1 4 4v9a4 4 0 0 1 -4 4h-22a4 4 0 0 1 -4 -4v-9a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 15v14" fill="none" stroke="#9ab7cd" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M18 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#w${uid})`}/>
      <path d="M18 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#s${uid})`}/>
      <path d="M18 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M40 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#w${uid})`}/>
      <path d="M40 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#s${uid})`}/>
      <path d="M40 39a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27.5 9h9a1.5 1.5 0 0 1 1.5 1.5v0a1.5 1.5 0 0 1 -1.5 1.5h-9a1.5 1.5 0 0 1 -1.5 -1.5v0a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#p${uid})`}/>
      <path d="M27.5 9h9a1.5 1.5 0 0 1 1.5 1.5v0a1.5 1.5 0 0 1 -1.5 1.5h-9a1.5 1.5 0 0 1 -1.5 -1.5v0a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M27.5 9h9a1.5 1.5 0 0 1 1.5 1.5v0a1.5 1.5 0 0 1 -1.5 1.5h-9a1.5 1.5 0 0 1 -1.5 -1.5v0a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

