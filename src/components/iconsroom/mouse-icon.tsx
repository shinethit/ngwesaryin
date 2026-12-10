import { useId, type SVGProps } from "react";

// mouse — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MouseIcon({ size = 32, hue = 235, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-mouse ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-mouse{overflow:visible}.ki-mouse *{transform-box:fill-box;transform-origin:center}.ki-mouse [transform]{transform-box:view-box;transform-origin:0 0}.ki-mouse .shell{transform-box:view-box;transform-origin:32px 54px}.ki-mouse:hover .wheel,.ki-mouse.ki-on .wheel{animation:ki-mouse-wheel 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-mouse:hover .shell,.ki-mouse.ki-on .shell{animation:ki-mouse-shell 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-mouse-wheel{0%,100%{transform:none}12%{transform:translate(0px,-0.48px)}38%{transform:translate(0px,3px)}58%{transform:translate(0px,2.52px)}78%{transform:translate(0px,-0.27px)}}@keyframes ki-mouse-shell{0%,100%{transform:none}12%{transform:rotate(-2deg)}42%{transform:scale(1.03,0.95)}68%{transform:scale(0.99,1.02)}}@media (prefers-reduced-motion:reduce){.ki-mouse *{animation:none!important}}`}</style>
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
      <g className="shell">
      <path d="M14 29C14-1 50-1 50 29v9c0 25-36 25-36 0Z" fill={`url(#w${uid})`}/>
      <path d="M14 29C14-1 50-1 50 29v9c0 25-36 25-36 0Z" fill={`url(#s${uid})`}/>
      <path d="M14 29C14-1 50-1 50 29v9c0 25-36 25-36 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 9v12" fill="none" stroke="#a2acbb" strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="wheel">
      <path d="M31.5 16h1a3.5 3.5 0 0 1 3.5 3.5v8a3.5 3.5 0 0 1 -3.5 3.5h-1a3.5 3.5 0 0 1 -3.5 -3.5v-8a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#b${uid})`}/>
      <path d="M31.5 16h1a3.5 3.5 0 0 1 3.5 3.5v8a3.5 3.5 0 0 1 -3.5 3.5h-1a3.5 3.5 0 0 1 -3.5 -3.5v-8a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#s${uid})`}/>
      <path d="M31.5 16h1a3.5 3.5 0 0 1 3.5 3.5v8a3.5 3.5 0 0 1 -3.5 3.5h-1a3.5 3.5 0 0 1 -3.5 -3.5v-8a3.5 3.5 0 0 1 3.5 -3.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30 21h4M30 25h4" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      </g>
    </svg>
  );
}

