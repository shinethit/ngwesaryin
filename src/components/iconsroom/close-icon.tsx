import { useId, type SVGProps } from "react";

// close — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CloseIcon({ size = 32, hue = 22, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-close ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-close{overflow:visible}.ki-close *{transform-box:fill-box;transform-origin:center}.ki-close [transform]{transform-box:view-box;transform-origin:0 0}.ki-close:hover .cross,.ki-close.ki-on .cross{animation:ki-close-cross 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-close-cross{0%,100%{transform:none}12%{transform:rotate(-7deg)}38%{transform:rotate(24deg) scale(0.78,0.78)}62%{transform:rotate(-5deg)}80%{transform:rotate(2deg)}}@media (prefers-reduced-motion:reduce){.ki-close *{animation:none!important}}`}</style>
      <defs>
      <linearGradient id={`bu${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.95 .08 var(--h))" }}/>
      <stop offset=".5" style={{ stopColor: "oklch(.8 .16 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.58 .18 var(--h))" }}/>
      </linearGradient>
      <linearGradient id={`du${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.78 .15 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.48 .17 var(--h))" }}/>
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
      <g className="cross">
      <path d="M17 17l30 30M47 17 17 47" fill="none" stroke={`url(#du${uid})`} strokeWidth="12.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M17 17l30 30M47 17 17 47" fill="none" stroke={`url(#bu${uid})`} strokeWidth="11" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

