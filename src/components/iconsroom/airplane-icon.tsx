import { useId, type SVGProps } from "react";

// airplane — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function AirplaneIcon({ size = 32, hue = 220, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-airplane ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-airplane{overflow:visible}.ki-airplane *{transform-box:fill-box;transform-origin:center}.ki-airplane [transform]{transform-box:view-box;transform-origin:0 0}.ki-airplane .ap-sl{opacity:0}.ki-airplane:hover .ap-ap,.ki-airplane.ki-on .ap-ap{animation:ki-airplane-fly 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-airplane:hover .sh,.ki-airplane.ki-on .sh{animation:ki-airplane-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-airplane:hover .ap-sl,.ki-airplane.ki-on .ap-sl{animation:ki-airplane-lines 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-airplane-fly{0%,100%{transform:none}12%{transform:translate(-3px,2px) rotate(5deg)}34%{transform:translate(6px,-9px) rotate(-13deg) scale(1,.86)}52%{transform:translate(3px,4px) rotate(9deg) scale(1,.92)}68%{transform:translate(-2px,-2px) rotate(-4deg)}83%{transform:translate(.5px,.5px) rotate(1.5deg)}}@keyframes ki-airplane-shd{0%,100%{transform:none;opacity:1}12%{transform:translateX(-3px) scaleX(1.05)}34%{transform:translateX(6px) scaleX(.6);opacity:.5}52%{transform:translateX(3px) scaleX(1.08);opacity:1}68%{transform:scaleX(.92)}}@keyframes ki-airplane-lines{0%,16%{opacity:0;transform:none}30%{opacity:1;transform:translateX(-3px)}50%,100%{opacity:0;transform:translateX(-10px)}}@media (prefers-reduced-motion:reduce){.ki-airplane *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`d${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.82 0.0595 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.66 0.136 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.48 0.17 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.4 0.1615 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.48 0.14450000000000002 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
      </radialGradient>
      <linearGradient id={`bu${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.95 .08 var(--h))" }}/>
      <stop offset=".5" style={{ stopColor: "oklch(.8 .16 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.58 .18 var(--h))" }}/>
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
      <ellipse cx="33.5" cy="59" rx="16" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="8.06" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="ap-sl">
      <path d="M5 44h8M2 49h7" style={{ stroke: "oklch(.8 .05 var(--h))" }} strokeWidth="1.8" strokeLinecap="round"/>
      </g>
      <g className="ap-ap">
      <path d="M31 25L39 14.5C39.8 13.4 41.6 13.6 41.8 15L41.5 25Z" fill={`url(#d${uid})`}/>
      <path d="M31 25L39 14.5C39.8 13.4 41.6 13.6 41.8 15L41.5 25Z" fill={`url(#s${uid})`}/>
      <path d="M31 25L39 14.5C39.8 13.4 41.6 13.6 41.8 15L41.5 25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M9 27L7.2 13.5C7 12 8.8 11.2 9.8 12.3L21 25Z" fill={`url(#b${uid})`}/>
      <path d="M9 27L7.2 13.5C7 12 8.8 11.2 9.8 12.3L21 25Z" fill={`url(#s${uid})`}/>
      <path d="M9 27L7.2 13.5C7 12 8.8 11.2 9.8 12.3L21 25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M8.5 27.5C8.5 25.8 10 24.5 12 24.5H46C52.5 24.5 57 27.8 57 31.5C57 35.3 52.5 38.5 46 38.5H22C15 38.5 9.5 33.5 8.5 27.5Z" fill={`url(#w${uid})`}/>
      <path d="M8.5 27.5C8.5 25.8 10 24.5 12 24.5H46C52.5 24.5 57 27.8 57 31.5C57 35.3 52.5 38.5 46 38.5H22C15 38.5 9.5 33.5 8.5 27.5Z" fill={`url(#s${uid})`}/>
      <path d="M8.5 27.5C8.5 25.8 10 24.5 12 24.5H46C52.5 24.5 57 27.8 57 31.5C57 35.3 52.5 38.5 46 38.5H22C15 38.5 9.5 33.5 8.5 27.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10.8 33.4H55.4C54.6 35 53.3 36.3 51.6 37.2H18.2C15.4 36.6 12.8 35.3 10.8 33.4Z" fill={`url(#bu${uid})`} opacity=".9"/>
      <path d="M21.7 29.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z" style={{ fill: "oklch(.42 .09 var(--h))" }}/>
      <path d="M26.1 29.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z" style={{ fill: "oklch(.42 .09 var(--h))" }}/>
      <path d="M30.5 29.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z" style={{ fill: "oklch(.42 .09 var(--h))" }}/>
      <path d="M34.9 29.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z" style={{ fill: "oklch(.42 .09 var(--h))" }}/>
      <path d="M39.3 29.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z" style={{ fill: "oklch(.42 .09 var(--h))" }}/>
      <path d="M43.7 29.4a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z" style={{ fill: "oklch(.42 .09 var(--h))" }}/>
      <path d="M50.3 27.3C52.7 27.4 54.6 28.7 55.7 30.4H50.3Z" style={{ fill: "oklch(.4 .1 var(--h))" }}/>
      <path d="M29 26.3A7 0.9 0 1 0 15 26.3A7 0.9 0 1 0 29 26.3Z" fill="#fff" opacity="0.85"/>
      <path d="M13 32L4.6 35.8C3.6 36.3 4 37.8 5.1 37.7L19 35.5Z" fill={`url(#b${uid})`}/>
      <path d="M13 32L4.6 35.8C3.6 36.3 4 37.8 5.1 37.7L19 35.5Z" fill={`url(#s${uid})`}/>
      <path d="M13 32L4.6 35.8C3.6 36.3 4 37.8 5.1 37.7L19 35.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27 33.5L36.5 47C37.3 48.2 39.2 47.8 39.4 46.4L41.5 33.5Z" fill={`url(#b${uid})`}/>
      <path d="M27 33.5L36.5 47C37.3 48.2 39.2 47.8 39.4 46.4L41.5 33.5Z" fill={`url(#s${uid})`}/>
      <path d="M27 33.5L36.5 47C37.3 48.2 39.2 47.8 39.4 46.4L41.5 33.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M33.9 37.6h5.7a2.4 2.4 0 0 1 2.4 2.4v0a2.4 2.4 0 0 1 -2.4 2.4h-5.7a2.4 2.4 0 0 1 -2.4 -2.4v0a2.4 2.4 0 0 1 2.4 -2.4Z" fill={`url(#mr${uid})`}/>
      <path d="M33.9 37.6h5.7a2.4 2.4 0 0 1 2.4 2.4v0a2.4 2.4 0 0 1 -2.4 2.4h-5.7a2.4 2.4 0 0 1 -2.4 -2.4v0a2.4 2.4 0 0 1 2.4 -2.4Z" fill={`url(#s${uid})`}/>
      <path d="M33.9 37.6h5.7a2.4 2.4 0 0 1 2.4 2.4v0a2.4 2.4 0 0 1 -2.4 2.4h-5.7a2.4 2.4 0 0 1 -2.4 -2.4v0a2.4 2.4 0 0 1 2.4 -2.4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M39.8 40a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" fill="#3a3d45"/>
      <path d="M33.61 37.92A2.5 0.8 50 1 0 30.39 34.08A2.5 0.8 50 1 0 33.61 37.92Z" fill="#fff" opacity="0.6"/>
      </g>
    </svg>
  );
}

