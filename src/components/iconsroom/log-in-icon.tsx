import { useId, type SVGProps } from "react";

// log-in — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function LogInIcon({ size = 32, hue = 160, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-log-in ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-log-in{overflow:visible}.ki-log-in *{transform-box:fill-box;transform-origin:center}.ki-log-in [transform]{transform-box:view-box;transform-origin:0 0}.ki-log-in:hover .arrow,.ki-log-in.ki-on .arrow{animation:ki-log-in-arrow 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-log-in-arrow{0%,100%{transform:none}12%{transform:translate(-1.44px,0px)}38%{transform:translate(9px,0px)}58%{transform:translate(7.56px,0px)}78%{transform:translate(-0.81px,0px)}}@media (prefers-reduced-motion:reduce){.ki-log-in *{animation:none!important}}`}</style>
      <defs>
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
      </linearGradient>
      <linearGradient id={`bu${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.95 .08 var(--h))" }}/>
      <stop offset=".5" style={{ stopColor: "oklch(.8 .16 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.58 .18 var(--h))" }}/>
      </linearGradient>
      <linearGradient id={`du${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.78 .15 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.48 .17 var(--h))" }}/>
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
      <path d="M29 9h22q5 0 5 5v36q0 5-5 5H29v-5h20V15H29z" fill={`url(#m${uid})`}/>
      <path d="M29 9h22q5 0 5 5v36q0 5-5 5H29v-5h20V15H29z" fill={`url(#s${uid})`}/>
      <path d="M29 9h22q5 0 5 5v36q0 5-5 5H29v-5h20V15H29z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="arrow">
      <path d="M8 32h31M29 22l11 10-11 10" fill="none" stroke={`url(#du${uid})`} strokeWidth="7.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M8 32h31M29 22l11 10-11 10" fill="none" stroke={`url(#bu${uid})`} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

