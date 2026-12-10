import { useId, type SVGProps } from "react";

// snowflake — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SnowflakeIcon({ size = 32, hue = 220, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-snowflake ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-snowflake{overflow:visible}.ki-snowflake *{transform-box:fill-box;transform-origin:center}.ki-snowflake [transform]{transform-box:view-box;transform-origin:0 0}.ki-snowflake .flake{transform-box:view-box;transform-origin:32px 32px}.ki-snowflake:hover .flake,.ki-snowflake.ki-on .flake{animation:ki-snowflake-flake 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-snowflake-flake{0%,100%{transform:none}12%{transform:rotate(-6deg)}37%{transform:rotate(27deg) translate(0px,2px)}62%{transform:rotate(16deg)}84%{transform:rotate(-2deg)}}@media (prefers-reduced-motion:reduce){.ki-snowflake *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
      </radialGradient>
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
      <g className="flake">
      <path d="M32 7v50M10 19l44 26M10 45l44-26M26 12l6 6 6-6M26 52l6-6 6 6M12 26l8-1-2-8M46 47l-2-8 8-1M12 38l8 1-2 8M46 17l-2 8 8 1" fill="none" stroke={`url(#du${uid})`} strokeWidth="4.9" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M32 7v50M10 19l44 26M10 45l44-26M26 12l6 6 6-6M26 52l6-6 6 6M12 26l8-1-2-8M46 47l-2-8 8-1M12 38l8 1-2 8M46 17l-2 8 8 1" fill="none" stroke={`url(#bu${uid})`} strokeWidth="3.4" strokeLinejoin="round" strokeLinecap="round"/>
      <path d="M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" fill={`url(#w${uid})`}/>
      <path d="M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" fill={`url(#s${uid})`}/>
      <path d="M28 32a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

