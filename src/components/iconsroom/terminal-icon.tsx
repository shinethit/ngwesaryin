import { useId, type SVGProps } from "react";

// terminal — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function TerminalIcon({ size = 32, hue = 150, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-terminal ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-terminal{overflow:visible}.ki-terminal *{transform-box:fill-box;transform-origin:center}.ki-terminal [transform]{transform-box:view-box;transform-origin:0 0}.ki-terminal:hover .prompt,.ki-terminal.ki-on .prompt{animation:ki-terminal-prompt 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-terminal:hover .cursor,.ki-terminal.ki-on .cursor{animation:ki-terminal-cursor 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-terminal-prompt{0%,100%{transform:none}12%{transform:translate(-0.48px,0px)}38%{transform:translate(3px,0px)}58%{transform:translate(2.52px,0px)}78%{transform:translate(-0.27px,0px)}}@keyframes ki-terminal-cursor{0%,100%{transform:none}12%{transform:scale(1,1)}34%{transform:scale(0.15,1)}56%{transform:scale(1,1)}74%{transform:scale(0.48,1)}}@media (prefers-reduced-motion:reduce){.ki-terminal *{animation:none!important}}`}</style>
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
      <path d="M11 10h42a6 6 0 0 1 6 6v32a6 6 0 0 1 -6 6h-42a6 6 0 0 1 -6 -6v-32a6 6 0 0 1 6 -6Z" fill={`url(#q${uid})`}/>
      <path d="M11 10h42a6 6 0 0 1 6 6v32a6 6 0 0 1 -6 6h-42a6 6 0 0 1 -6 -6v-32a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M11 10h42a6 6 0 0 1 6 6v32a6 6 0 0 1 -6 6h-42a6 6 0 0 1 -6 -6v-32a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10 11h44a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-44a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3Z" fill={`url(#m${uid})`}/>
      <path d="M10 11h44a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-44a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M10 11h44a3 3 0 0 1 3 3v2a3 3 0 0 1 -3 3h-44a3 3 0 0 1 -3 -3v-2a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M13 14h1m4 0h1" fill="none" stroke="#526575" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"/>
      <g className="prompt">
      <path d="M14 28l8 7-8 7" fill="none" stroke={`url(#du${uid})`} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M14 28l8 7-8 7" fill="none" stroke={`url(#bu${uid})`} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="cursor">
      <path d="M29 40h11a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-11a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1Z" fill={`url(#b${uid})`}/>
      <path d="M29 40h11a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-11a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M29 40h11a1 1 0 0 1 1 1v2a1 1 0 0 1 -1 1h-11a1 1 0 0 1 -1 -1v-2a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

