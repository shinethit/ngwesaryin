import { useId, type SVGProps } from "react";

// storefront — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function StorefrontIcon({ size = 32, hue = 18, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-storefront ${className}`}
      style={{ "--h": hue, "--h2": 215, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-storefront{overflow:visible}.ki-storefront *{transform-box:fill-box;transform-origin:center}.ki-storefront [transform]{transform-box:view-box;transform-origin:0 0}.ki-storefront .sf{transform-box:view-box;transform-origin:32px 56px}.ki-storefront .aw{transform-origin:50% 0}.ki-storefront .sg{transform-box:view-box;transform-origin:41px 34.5px}.ki-storefront .gl{transform:translateX(-30px)}.ki-storefront:hover .sf,.ki-storefront.ki-on .sf{animation:ki-storefront-sf 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-storefront:hover .aw,.ki-storefront.ki-on .aw{animation:ki-storefront-aw 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-storefront:hover .sg,.ki-storefront.ki-on .sg{animation:ki-storefront-sg 1000ms cubic-bezier(.45,0,.25,1) 150ms;animation-fill-mode:both}.ki-storefront:hover .gl,.ki-storefront.ki-on .gl{animation:ki-storefront-gl 600ms cubic-bezier(.22,1,.36,1) 350ms;animation-fill-mode:both}.ki-storefront:hover .sh,.ki-storefront.ki-on .sh{animation:ki-storefront-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-storefront-sf{0%,100%{transform:none}10%{transform:scale(1.04,.94)}28%{transform:scale(.97,1.04)}44%{transform:scale(1.01,.99)}58%{transform:none}}@keyframes ki-storefront-aw{0%,100%{transform:none}10%{transform:scaleY(.72)}30%{transform:scaleY(1.2)}44%{transform:scaleY(.92)}58%{transform:scaleY(1.05)}72%{transform:scaleY(.98)}}@keyframes ki-storefront-sg{0%,100%{transform:none}22%{transform:rotate(22deg)}42%{transform:rotate(-15deg)}60%{transform:rotate(8deg)}76%{transform:rotate(-3.5deg)}90%{transform:rotate(1deg)}}@keyframes ki-storefront-gl{0%{transform:translateX(-30px)}100%{transform:translateX(40px)}}@keyframes ki-storefront-shd{0%,100%{transform:none}10%{transform:scaleX(1.05)}28%{transform:scaleX(.97)}}@media (prefers-reduced-motion:reduce){.ki-storefront *{animation:none!important}}`}</style>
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
      <radialGradient id={`c${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.98 0.0595 var(--h2))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.87 0.136 var(--h2))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.68 0.17 var(--h2))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.6 0.1615 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.68 0.14450000000000002 var(--h2))" }}/>
      </radialGradient>
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`k${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#f4f4f6" }}/>
      <stop offset="0.4" style={{ stopColor: "#d9dadf" }}/>
      <stop offset="0.78" style={{ stopColor: "#b3b5bd" }}/>
      <stop offset="0.92" style={{ stopColor: "#a2a4ad" }}/>
      <stop offset="1" style={{ stopColor: "#b8bac2" }}/>
      </radialGradient>
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
      </radialGradient>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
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
      <clipPath id={`cp${uid}`}>
      <path d="M16.5 34h12a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1 -2.5 2.5h-12a2.5 2.5 0 0 1 -2.5 -2.5v-8a2.5 2.5 0 0 1 2.5 -2.5Z M37.5 34h9a2.5 2.5 0 0 1 2.5 2.5v17a2.5 2.5 0 0 1 -2.5 2.5h-9a2.5 2.5 0 0 1 -2.5 -2.5v-17a2.5 2.5 0 0 1 2.5 -2.5Z"/>
      </clipPath>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="26" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="14.26" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="sf">
      <path d="M14 22h36a4 4 0 0 1 4 4v26a4 4 0 0 1 -4 4h-36a4 4 0 0 1 -4 -4v-26a4 4 0 0 1 4 -4Z" fill={`url(#p${uid})`}/>
      <path d="M14 22h36a4 4 0 0 1 4 4v26a4 4 0 0 1 -4 4h-36a4 4 0 0 1 -4 -4v-26a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M14 22h36a4 4 0 0 1 4 4v26a4 4 0 0 1 -4 4h-36a4 4 0 0 1 -4 -4v-26a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M11.5 52h41a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-41a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#k${uid})`}/>
      <path d="M11.5 52h41a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-41a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M11.5 52h41a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-41a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16.5 34h12a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1 -2.5 2.5h-12a2.5 2.5 0 0 1 -2.5 -2.5v-8a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#c${uid})`}/>
      <path d="M16.5 34h12a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1 -2.5 2.5h-12a2.5 2.5 0 0 1 -2.5 -2.5v-8a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M16.5 34h12a2.5 2.5 0 0 1 2.5 2.5v8a2.5 2.5 0 0 1 -2.5 2.5h-12a2.5 2.5 0 0 1 -2.5 -2.5v-8a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14.3 47h16.4a1.3 1.3 0 0 1 1.3 1.3v0a1.3 1.3 0 0 1 -1.3 1.3h-16.4a1.3 1.3 0 0 1 -1.3 -1.3v0a1.3 1.3 0 0 1 1.3 -1.3Z" fill={`url(#k${uid})`}/>
      <path d="M14.3 47h16.4a1.3 1.3 0 0 1 1.3 1.3v0a1.3 1.3 0 0 1 -1.3 1.3h-16.4a1.3 1.3 0 0 1 -1.3 -1.3v0a1.3 1.3 0 0 1 1.3 -1.3Z" fill={`url(#s${uid})`}/>
      <path d="M14.3 47h16.4a1.3 1.3 0 0 1 1.3 1.3v0a1.3 1.3 0 0 1 -1.3 1.3h-16.4a1.3 1.3 0 0 1 -1.3 -1.3v0a1.3 1.3 0 0 1 1.3 -1.3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M37.5 34h9a2.5 2.5 0 0 1 2.5 2.5v17a2.5 2.5 0 0 1 -2.5 2.5h-9a2.5 2.5 0 0 1 -2.5 -2.5v-17a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#c${uid})`}/>
      <path d="M37.5 34h9a2.5 2.5 0 0 1 2.5 2.5v17a2.5 2.5 0 0 1 -2.5 2.5h-9a2.5 2.5 0 0 1 -2.5 -2.5v-17a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M37.5 34h9a2.5 2.5 0 0 1 2.5 2.5v17a2.5 2.5 0 0 1 -2.5 2.5h-9a2.5 2.5 0 0 1 -2.5 -2.5v-17a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M37.5 34h9a2.5 2.5 0 0 1 2.5 2.5v17a2.5 2.5 0 0 1 -2.5 2.5h-9a2.5 2.5 0 0 1 -2.5 -2.5v-17a2.5 2.5 0 0 1 2.5 -2.5Z" style={{ stroke: "oklch(.45 .06 var(--h2))" }} strokeWidth="1"/>
      <g clipPath={`url(#cp${uid})`}>
      <path className="gl" d="M10 56 24 30h5L15 56z" fill="#fff" opacity=".6"/>
      </g>
      <path d="M36.8 46a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z" fill={`url(#mr${uid})`}/>
      <path d="M36.8 46a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z" fill={`url(#s${uid})`}/>
      <path d="M36.8 46a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.58 35.3A2.4 0.9 -30 1 0 14.42 37.7A2.4 0.9 -30 1 0 18.58 35.3Z" fill="#fff" opacity="0.8"/>
      <g className="aw">
      <path d="M11.5 9.5h41a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-41a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#d${uid})`}/>
      <path d="M11.5 9.5h41a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-41a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M11.5 9.5h41a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-41a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12 13L18.67 13L16 25A4 4 0 0 1 8 25Z" fill={`url(#b${uid})`}/>
      <path d="M12 13L18.67 13L16 25A4 4 0 0 1 8 25Z" fill={`url(#s${uid})`}/>
      <path d="M12 13L18.67 13L16 25A4 4 0 0 1 8 25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.67 13L25.33 13L24 25A4 4 0 0 1 16 25Z" fill={`url(#w${uid})`}/>
      <path d="M18.67 13L25.33 13L24 25A4 4 0 0 1 16 25Z" fill={`url(#s${uid})`}/>
      <path d="M18.67 13L25.33 13L24 25A4 4 0 0 1 16 25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25.33 13L32 13L32 25A4 4 0 0 1 24 25Z" fill={`url(#b${uid})`}/>
      <path d="M25.33 13L32 13L32 25A4 4 0 0 1 24 25Z" fill={`url(#s${uid})`}/>
      <path d="M25.33 13L32 13L32 25A4 4 0 0 1 24 25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 13L38.67 13L40 25A4 4 0 0 1 32 25Z" fill={`url(#w${uid})`}/>
      <path d="M32 13L38.67 13L40 25A4 4 0 0 1 32 25Z" fill={`url(#s${uid})`}/>
      <path d="M32 13L38.67 13L40 25A4 4 0 0 1 32 25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38.67 13L45.33 13L48 25A4 4 0 0 1 40 25Z" fill={`url(#b${uid})`}/>
      <path d="M38.67 13L45.33 13L48 25A4 4 0 0 1 40 25Z" fill={`url(#s${uid})`}/>
      <path d="M38.67 13L45.33 13L48 25A4 4 0 0 1 40 25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M45.33 13L52 13L56 25A4 4 0 0 1 48 25Z" fill={`url(#w${uid})`}/>
      <path d="M45.33 13L52 13L56 25A4 4 0 0 1 48 25Z" fill={`url(#s${uid})`}/>
      <path d="M45.33 13L52 13L56 25A4 4 0 0 1 48 25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="sg">
      <path d="M40 34.5 37.5 38M42 34.5l2.5 3.5" stroke="#8a8f98" strokeWidth=".8"/>
      <path d="M37.1 37.5h7.8a1.6 1.6 0 0 1 1.6 1.6v2.8a1.6 1.6 0 0 1 -1.6 1.6h-7.8a1.6 1.6 0 0 1 -1.6 -1.6v-2.8a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#w${uid})`}/>
      <path d="M37.1 37.5h7.8a1.6 1.6 0 0 1 1.6 1.6v2.8a1.6 1.6 0 0 1 -1.6 1.6h-7.8a1.6 1.6 0 0 1 -1.6 -1.6v-2.8a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#s${uid})`}/>
      <path d="M37.1 37.5h7.8a1.6 1.6 0 0 1 1.6 1.6v2.8a1.6 1.6 0 0 1 -1.6 1.6h-7.8a1.6 1.6 0 0 1 -1.6 -1.6v-2.8a1.6 1.6 0 0 1 1.6 -1.6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38 40.5h6" strokeWidth="1.6" strokeLinecap="round" style={{ stroke: "oklch(.62 .17 150)" }}/>
      </g>
      </g>
    </svg>
  );
}

