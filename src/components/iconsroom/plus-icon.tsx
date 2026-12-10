import { useId, type SVGProps } from "react";

// plus — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PlusIcon({ size = 32, hue = 153, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-plus ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-plus{overflow:visible}.ki-plus *{transform-box:fill-box;transform-origin:center}.ki-plus [transform]{transform-box:view-box;transform-origin:0 0}.ki-plus:hover .cross,.ki-plus.ki-on .cross{animation:ki-plus-cross 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-plus-cross{0%,100%{transform:none}12%{transform:rotate(-8deg)}34%{transform:rotate(6deg) scale(1.14,1.14)}54%{transform:rotate(-3deg)}74%{transform:scale(1.02,1.02)}}@media (prefers-reduced-motion:reduce){.ki-plus *{animation:none!important}}`}</style>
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
      <path d="M32 12v40M12 32h40" fill="none" stroke={`url(#du${uid})`} strokeWidth="13.5" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M32 12v40M12 32h40" fill="none" stroke={`url(#bu${uid})`} strokeWidth="12" strokeLinejoin="round" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

