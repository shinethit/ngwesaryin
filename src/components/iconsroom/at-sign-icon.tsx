import { useId, type SVGProps } from "react";

// at-sign — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function AtSignIcon({ size = 32, hue = 260, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-at-sign ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-at-sign{overflow:visible}.ki-at-sign *{transform-box:fill-box;transform-origin:center}.ki-at-sign [transform]{transform-box:view-box;transform-origin:0 0}.ki-at-sign .coil{transform-box:view-box;transform-origin:32px 32px}.ki-at-sign:hover .coil,.ki-at-sign.ki-on .coil{animation:ki-at-sign-coil 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-at-sign:hover .letter,.ki-at-sign.ki-on .letter{animation:ki-at-sign-letter 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-at-sign-coil{0%,100%{transform:none}12%{transform:rotate(1.95deg)}36%{transform:rotate(-13deg)}54%{transform:rotate(-8.84deg)}74%{transform:rotate(1.56deg)}88%{transform:rotate(-0.52deg)}}@keyframes ki-at-sign-letter{0%,100%{transform:none}12%{transform:scale(0.92,0.92)}34%{transform:scale(1.12,1.12)}52%{transform:scale(0.96,0.96)}72%{transform:scale(1.03,1.03)}}@media (prefers-reduced-motion:reduce){.ki-at-sign *{animation:none!important}}`}</style>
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
      <g className="coil">
      <path d="M43 22l-2 16q0 7 7 4c13-6 11-32-7-35C23 3 8 14 7 31 5 49 23 61 41 54" fill="none" stroke={`url(#du${uid})`} strokeWidth="6.7" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M43 22l-2 16q0 7 7 4c13-6 11-32-7-35C23 3 8 14 7 31 5 49 23 61 41 54" fill="none" stroke={`url(#bu${uid})`} strokeWidth="5.2" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
      <g className="letter">
      <path d="M41 26c-4-10-18-5-19 7-2 12 13 15 18 2" fill="none" stroke={`url(#du${uid})`} strokeWidth="6.3" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M41 26c-4-10-18-5-19 7-2 12 13 15 18 2" fill="none" stroke={`url(#bu${uid})`} strokeWidth="4.8" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

