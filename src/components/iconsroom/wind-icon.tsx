import { useId, type SVGProps } from "react";

// wind — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function WindIcon({ size = 32, hue = 195, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-wind ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-wind{overflow:visible}.ki-wind *{transform-box:fill-box;transform-origin:center}.ki-wind [transform]{transform-box:view-box;transform-origin:0 0}.ki-wind:hover .upper,.ki-wind.ki-on .upper{animation:ki-wind-upper 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-wind:hover .middle,.ki-wind.ki-on .middle{animation:ki-wind-middle 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-wind:hover .lower,.ki-wind.ki-on .lower{animation:ki-wind-lower 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-wind-upper{0%,100%{transform:none}12%{transform:translate(-0.64px,0px)}38%{transform:translate(4px,0px)}58%{transform:translate(3.36px,0px)}78%{transform:translate(-0.36px,0px)}}@keyframes ki-wind-middle{0%,100%{transform:none}12%{transform:translate(0.48px,0px)}38%{transform:translate(-3px,0px)}58%{transform:translate(-2.52px,0px)}78%{transform:translate(0.27px,0px)}}@keyframes ki-wind-lower{0%,100%{transform:none}20%{transform:translate(-1px,0px)}48%{transform:translate(5px,0px)}75%{transform:translate(-1px,0px)}}@media (prefers-reduced-motion:reduce){.ki-wind *{animation:none!important}}`}</style>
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
      <g className="upper">
      <path d="M5 24h31c14 0 14-17 3-16-5 0-7 4-6 7" fill="none" stroke={`url(#du${uid})`} strokeWidth="5.7" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M5 24h31c14 0 14-17 3-16-5 0-7 4-6 7" fill="none" stroke={`url(#bu${uid})`} strokeWidth="4.2" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="middle">
      <path d="M10 34h36q12 0 11-10" fill="none" stroke={`url(#du${uid})`} strokeWidth="6.3" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M10 34h36q12 0 11-10" fill="none" stroke={`url(#bu${uid})`} strokeWidth="4.8" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="lower">
      <path d="M6 44h24c12 0 12 14 3 13" fill="none" stroke={`url(#du${uid})`} strokeWidth="5.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M6 44h24c12 0 12 14 3 13" fill="none" stroke={`url(#bu${uid})`} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

