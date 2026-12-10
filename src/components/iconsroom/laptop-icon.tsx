import { useId, type SVGProps } from "react";

// laptop — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function LaptopIcon({ size = 32, hue = 265, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-laptop ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-laptop{overflow:visible}.ki-laptop *{transform-box:fill-box;transform-origin:center}.ki-laptop [transform]{transform-box:view-box;transform-origin:0 0}.ki-laptop .lid{transform-box:view-box;transform-origin:32px 40px}.ki-laptop:hover .lid,.ki-laptop.ki-on .lid{animation:ki-laptop-lid 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-laptop-lid{0%,100%{transform:none}12%{transform:scale(1,1.03)}42%{transform:scale(1,0.3)}56%{transform:scale(1,0.38)}78%{transform:scale(1,1.04)}}@media (prefers-reduced-motion:reduce){.ki-laptop *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`k${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#f4f4f6" }}/>
      <stop offset="0.4" style={{ stopColor: "#d9dadf" }}/>
      <stop offset="0.78" style={{ stopColor: "#b3b5bd" }}/>
      <stop offset="0.92" style={{ stopColor: "#a2a4ad" }}/>
      <stop offset="1" style={{ stopColor: "#b8bac2" }}/>
      </radialGradient>
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="lid">
      <path d="M14 10h36a4 4 0 0 1 4 4v23a4 4 0 0 1 -4 4h-36a4 4 0 0 1 -4 -4v-23a4 4 0 0 1 4 -4Z" fill={`url(#q${uid})`}/>
      <path d="M14 10h36a4 4 0 0 1 4 4v23a4 4 0 0 1 -4 4h-36a4 4 0 0 1 -4 -4v-23a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M14 10h36a4 4 0 0 1 4 4v23a4 4 0 0 1 -4 4h-36a4 4 0 0 1 -4 -4v-23a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15.5 13h33a2.5 2.5 0 0 1 2.5 2.5v20a2.5 2.5 0 0 1 -2.5 2.5h-33a2.5 2.5 0 0 1 -2.5 -2.5v-20a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#b${uid})`}/>
      <path d="M15.5 13h33a2.5 2.5 0 0 1 2.5 2.5v20a2.5 2.5 0 0 1 -2.5 2.5h-33a2.5 2.5 0 0 1 -2.5 -2.5v-20a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M15.5 13h33a2.5 2.5 0 0 1 2.5 2.5v20a2.5 2.5 0 0 1 -2.5 2.5h-33a2.5 2.5 0 0 1 -2.5 -2.5v-20a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24.57 15.97A5 1.4 -24 1 0 15.43 20.03A5 1.4 -24 1 0 24.57 15.97Z" fill="#fff" opacity="0.75"/>
      </g>
      <path d="M10 40h44l6 10q0 3-4 3H8q-4 0-4-3Z" fill={`url(#m${uid})`}/>
      <path d="M10 40h44l6 10q0 3-4 3H8q-4 0-4-3Z" fill={`url(#s${uid})`}/>
      <path d="M10 40h44l6 10q0 3-4 3H8q-4 0-4-3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M26 44h12l2 4H24Z" fill={`url(#k${uid})`}/>
      <path d="M26 44h12l2 4H24Z" fill={`url(#s${uid})`}/>
      <path d="M26 44h12l2 4H24Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
    </svg>
  );
}

