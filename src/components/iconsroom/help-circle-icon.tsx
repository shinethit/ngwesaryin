import { useId, type SVGProps } from "react";

// help-circle — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function HelpCircleIcon({ size = 32, hue = 303, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-help-circle ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-help-circle{overflow:visible}.ki-help-circle *{transform-box:fill-box;transform-origin:center}.ki-help-circle [transform]{transform-box:view-box;transform-origin:0 0}.ki-help-circle .hook{transform-box:view-box;transform-origin:32px 38px}.ki-help-circle:hover .hook,.ki-help-circle.ki-on .hook{animation:ki-help-circle-hook 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-help-circle:hover .dot,.ki-help-circle.ki-on .dot{animation:ki-help-circle-dot 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-help-circle-hook{0%,100%{transform:none}12%{transform:rotate(1.95deg)}36%{transform:rotate(-13deg)}54%{transform:rotate(-8.84deg)}74%{transform:rotate(1.56deg)}88%{transform:rotate(-0.52deg)}}@keyframes ki-help-circle-dot{0%,100%{transform:none}12%{transform:translate(0px,-0.48px)}38%{transform:translate(0px,3px)}58%{transform:translate(0px,2.52px)}78%{transform:translate(0px,-0.27px)}}@media (prefers-reduced-motion:reduce){.ki-help-circle *{animation:none!important}}`}</style>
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
      <path d="M8 32a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" fill={`url(#b${uid})`}/>
      <path d="M8 32a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" fill={`url(#s${uid})`}/>
      <path d="M8 32a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="hook">
      <path d="M24 24c0-10 19-11 19 0 0 7-11 7-11 15" fill="none" stroke="#fff" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="dot">
      <path d="M29 46a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#w${uid})`}/>
      <path d="M29 46a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#s${uid})`}/>
      <path d="M29 46a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

