import { useId, type SVGProps } from "react";

// corner-down-left — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CornerDownLeftIcon({ size = 32, hue = 236, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-corner-down-left ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-corner-down-left{overflow:visible}.ki-corner-down-left *{transform-box:fill-box;transform-origin:center}.ki-corner-down-left [transform]{transform-box:view-box;transform-origin:0 0}.ki-corner-down-left:hover .head,.ki-corner-down-left.ki-on .head{animation:ki-corner-down-left-head 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-corner-down-left-head{0%,100%{transform:none}12%{transform:translate(0.64px,-0.32px)}38%{transform:translate(-4px,2px)}58%{transform:translate(-3.36px,1.68px)}78%{transform:translate(0.36px,-0.18px)}}@media (prefers-reduced-motion:reduce){.ki-corner-down-left *{animation:none!important}}`}</style>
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
      <g className="head">
      <path d="M51 14v16q0 7-7 7H13M24 25 12 37l12 12" fill="none" stroke={`url(#du${uid})`} strokeWidth="9" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M51 14v16q0 7-7 7H13M24 25 12 37l12 12" fill="none" stroke={`url(#bu${uid})`} strokeWidth="7.5" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

