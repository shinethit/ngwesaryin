import { useId, type SVGProps } from "react";

// skip-forward — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SkipForwardIcon({ size = 32, hue = 244, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-skip-forward ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-skip-forward{overflow:visible}.ki-skip-forward *{transform-box:fill-box;transform-origin:center}.ki-skip-forward [transform]{transform-box:view-box;transform-origin:0 0}.ki-skip-forward:hover .head,.ki-skip-forward.ki-on .head{animation:ki-skip-forward-head 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-skip-forward:hover .stopper,.ki-skip-forward.ki-on .stopper{animation:ki-skip-forward-stopper 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-skip-forward-head{0%,100%{transform:none}12%{transform:translate(-0.64px,0px)}38%{transform:translate(4px,0px)}58%{transform:translate(3.36px,0px)}78%{transform:translate(-0.36px,0px)}}@keyframes ki-skip-forward-stopper{0%,100%{transform:none}38%{transform:translate(0px,0px)}45%{transform:translate(1.68px,0px)}61%{transform:translate(0px,0px)}}@media (prefers-reduced-motion:reduce){.ki-skip-forward *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <g className="head">
      <path d="M10 13q0-3 3-1l28 17q4 3 0 6L13 52q-3 2-3-1Z" fill={`url(#b${uid})`}/>
      <path d="M10 13q0-3 3-1l28 17q4 3 0 6L13 52q-3 2-3-1Z" fill={`url(#s${uid})`}/>
      <path d="M10 13q0-3 3-1l28 17q4 3 0 6L13 52q-3 2-3-1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="stopper">
      <path d="M49 12h1a3 3 0 0 1 3 3v34a3 3 0 0 1 -3 3h-1a3 3 0 0 1 -3 -3v-34a3 3 0 0 1 3 -3Z" fill={`url(#m${uid})`}/>
      <path d="M49 12h1a3 3 0 0 1 3 3v34a3 3 0 0 1 -3 3h-1a3 3 0 0 1 -3 -3v-34a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M49 12h1a3 3 0 0 1 3 3v34a3 3 0 0 1 -3 3h-1a3 3 0 0 1 -3 -3v-34a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

