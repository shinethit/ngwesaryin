import { useId, type SVGProps } from "react";

// link — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function LinkIcon({ size = 32, hue = 202, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-link ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-link{overflow:visible}.ki-link *{transform-box:fill-box;transform-origin:center}.ki-link [transform]{transform-box:view-box;transform-origin:0 0}.ki-link:hover .left,.ki-link.ki-on .left{animation:ki-link-left 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-link:hover .right,.ki-link.ki-on .right{animation:ki-link-right 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-link-left{0%,100%{transform:none}12%{transform:translate(0.64px,-0.64px)}38%{transform:translate(-4px,4px)}58%{transform:translate(-3.36px,3.36px)}78%{transform:translate(0.36px,-0.36px)}}@keyframes ki-link-right{0%,100%{transform:none}12%{transform:translate(-0.64px,0.64px)}38%{transform:translate(4px,-4px)}58%{transform:translate(3.36px,-3.36px)}78%{transform:translate(-0.36px,0.36px)}}@media (prefers-reduced-motion:reduce){.ki-link *{animation:none!important}}`}</style>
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
      <g className="left">
      <path d="M29 38l-6 6c-9 9-22-4-13-13l10-10c5-5 11-5 15-1" fill="none" stroke={`url(#du${uid})`} strokeWidth="8.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M29 38l-6 6c-9 9-22-4-13-13l10-10c5-5 11-5 15-1" fill="none" stroke={`url(#bu${uid})`} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="right">
      <path d="M35 26l6-6c9-9 22 4 13 13L44 43c-5 5-11 5-15 1" fill="none" stroke={`url(#du${uid})`} strokeWidth="8.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M35 26l6-6c9-9 22 4 13 13L44 43c-5 5-11 5-15 1" fill="none" stroke={`url(#bu${uid})`} strokeWidth="7" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

