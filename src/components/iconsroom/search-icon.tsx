import { useId, type SVGProps } from "react";

// search — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SearchIcon({ size = 32, hue = 205, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-search ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-search{overflow:visible}.ki-search *{transform-box:fill-box;transform-origin:center}.ki-search [transform]{transform-box:view-box;transform-origin:0 0}.ki-search .gl{transform:translateX(-24px)}.ki-search:hover .mg,.ki-search.ki-on .mg{animation:ki-search-look 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-search:hover .gl,.ki-search.ki-on .gl{animation:ki-search-gl 700ms cubic-bezier(.22,1,.36,1) 300ms;animation-fill-mode:both}.ki-search:hover .sh,.ki-search.ki-on .sh{animation:ki-search-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-search-look{0%,100%{transform:none}12%{transform:translate(-2px,2px) rotate(-7deg) scale(.97)}36%{transform:translate(7px,-5px) rotate(9deg) scale(1.05)}58%{transform:translate(-4px,3px) rotate(-5deg)}78%{transform:translate(1.5px,-1px) rotate(2deg)}}@keyframes ki-search-gl{0%{transform:translateX(-24px)}100%{transform:translateX(30px)}}@keyframes ki-search-shd{0%,100%{transform:none}36%{transform:translateX(6px) scaleX(.9)}58%{transform:translateX(-3px)}}@media (prefers-reduced-motion:reduce){.ki-search *{animation:none!important}}`}</style>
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
      <linearGradient id={`mx${uid}`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6d737d"/>
      <stop offset=".22" stopColor="#eef0f3"/>
      <stop offset=".42" stopColor="#a4aab3"/>
      <stop offset=".66" stopColor="#fafbfc"/>
      <stop offset="1" stopColor="#5e646e"/>
      </linearGradient>
      <linearGradient id={`o${uid}`} x1="0" y1="0" x2="1" y2=".3">
      <stop offset="0" stopColor="#d9a46c"/>
      <stop offset=".5" stopColor="#b47640"/>
      <stop offset="1" stopColor="#7f4c24"/>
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
      <clipPath id={`cp${uid}`}>
      <path d="M13.5 27a13.5 13.5 0 1 0 27 0a13.5 13.5 0 1 0 -27 0Z"/>
      </clipPath>
      </defs>
      <g className="sh">
      <ellipse cx="35.5" cy="59" rx="19" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="34.8" cy="58.4" rx="9.92" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="mg">
      <path d="M40 40 52 52" stroke={`url(#o${uid})`} strokeWidth="9" strokeLinecap="round"/>
      <path d="M42.2 40.6 52.4 50.8" stroke="#fff" strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M37.6 37.6 41.4 41.4" stroke={`url(#mx${uid})`} strokeWidth="10.5" strokeLinecap="round"/>
      <path d="M13.5 27a13.5 13.5 0 1 0 27 0a13.5 13.5 0 1 0 -27 0Z" fill={`url(#w${uid})`} opacity=".55"/>
      <g clipPath={`url(#cp${uid})`}>
      <path className="gl" d="M8 40 26 8h6L14 40z" fill="#fff" opacity=".7"/>
      </g>
      <path d="M8 27a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z M13.5 27a13.5 13.5 0 1 0 27 0a13.5 13.5 0 1 0 -27 0Z" fill={`url(#b${uid})`} fillRule="evenodd"/>
      <path d="M8 27a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z M13.5 27a13.5 13.5 0 1 0 27 0a13.5 13.5 0 1 0 -27 0Z" fill={`url(#s${uid})`} fillRule="evenodd"/>
      <path d="M8 27a19 19 0 1 0 38 0a19 19 0 1 0 -38 0Z" stroke={`url(#r${uid})`}/>
      <path d="M18.47 13.53A3.5 1.5 -45 1 0 13.53 18.47A3.5 1.5 -45 1 0 18.47 13.53Z" fill="#fff" opacity="0.85"/>
      </g>
    </svg>
  );
}

