import { useId, type SVGProps } from "react";

// credit-card — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CreditCardIcon({ size = 32, hue = 275, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-credit-card ${className}`}
      style={{ "--h": hue, "--h2": 84, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-credit-card{overflow:visible}.ki-credit-card *{transform-box:fill-box;transform-origin:center}.ki-credit-card [transform]{transform-box:view-box;transform-origin:0 0}.ki-credit-card .cd{transform-box:view-box;transform-origin:32px 50px}.ki-credit-card .gl{transform:translateX(-40px)}.ki-credit-card .cs,.ki-credit-card .sl{opacity:0}.ki-credit-card:hover .cd,.ki-credit-card.ki-on .cd{animation:ki-credit-card-swipe 1150ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-credit-card:hover .sl,.ki-credit-card.ki-on .sl{animation:ki-credit-card-lines 1150ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-credit-card:hover .gl,.ki-credit-card.ki-on .gl{animation:ki-credit-card-gl 550ms cubic-bezier(.22,1,.36,1) 400ms;animation-fill-mode:both}.ki-credit-card:hover .cs,.ki-credit-card.ki-on .cs{animation:ki-credit-card-tw 600ms cubic-bezier(.22,1,.36,1) 500ms;animation-fill-mode:both}.ki-credit-card:hover .sh,.ki-credit-card.ki-on .sh{animation:ki-credit-card-shd 1150ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-credit-card-swipe{0%,100%{transform:none}12%{transform:translate(-4px,1px) rotate(-6deg) scale(.97)}32%{transform:translate(9px,-2px) rotate(5deg) skewX(-9deg)}46%{transform:translate(7px,-1px) rotate(3deg)}62%{transform:translate(-2px,0) rotate(-2deg)}78%{transform:translateX(.8px) rotate(.8deg)}}@keyframes ki-credit-card-lines{0%,16%{opacity:0;transform:translateX(8px) scaleX(.3)}30%{opacity:1;transform:none}55%,100%{opacity:0;transform:translateX(-4px) scaleX(.5)}}@keyframes ki-credit-card-gl{0%{transform:translateX(-40px)}100%{transform:translateX(45px)}}@keyframes ki-credit-card-tw{0%{opacity:0;transform:scale(0) rotate(-45deg)}40%{opacity:1;transform:scale(1.2) rotate(10deg)}100%{opacity:0;transform:scale(.5) rotate(45deg)}}@keyframes ki-credit-card-shd{0%,100%{transform:none}12%{transform:translateX(-4px)}32%{transform:translateX(8px) scaleX(.95)}62%{transform:translateX(-2px)}}@media (prefers-reduced-motion:reduce){.ki-credit-card *{animation:none!important}}`}</style>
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
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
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
      <path d="M12 15h40a6 6 0 0 1 6 6v22a6 6 0 0 1 -6 6h-40a6 6 0 0 1 -6 -6v-22a6 6 0 0 1 6 -6Z"/>
      </clipPath>
      </defs>
      <g className="sl">
      <path d="M1 23h7M3 31h6M1 39h7" strokeWidth="2.2" strokeLinecap="round" style={{ stroke: "oklch(.72 .14 var(--h))" }}/>
      </g>
      <g className="sh">
      <ellipse cx="33.5" cy="57" rx="23" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="56.4" rx="12.4" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="cd">
      <path d="M13.5 16.5h40a6 6 0 0 1 6 6v22a6 6 0 0 1 -6 6h-40a6 6 0 0 1 -6 -6v-22a6 6 0 0 1 6 -6Z" fill={`url(#d${uid})`}/>
      <path d="M12 15h40a6 6 0 0 1 6 6v22a6 6 0 0 1 -6 6h-40a6 6 0 0 1 -6 -6v-22a6 6 0 0 1 6 -6Z" fill={`url(#b${uid})`}/>
      <path d="M12 15h40a6 6 0 0 1 6 6v22a6 6 0 0 1 -6 6h-40a6 6 0 0 1 -6 -6v-22a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M12 15h40a6 6 0 0 1 6 6v22a6 6 0 0 1 -6 6h-40a6 6 0 0 1 -6 -6v-22a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14.2 22h6.6a2.2 2.2 0 0 1 2.2 2.2v4.1a2.2 2.2 0 0 1 -2.2 2.2h-6.6a2.2 2.2 0 0 1 -2.2 -2.2v-4.1a2.2 2.2 0 0 1 2.2 -2.2Z" fill={`url(#c${uid})`}/>
      <path d="M14.2 22h6.6a2.2 2.2 0 0 1 2.2 2.2v4.1a2.2 2.2 0 0 1 -2.2 2.2h-6.6a2.2 2.2 0 0 1 -2.2 -2.2v-4.1a2.2 2.2 0 0 1 2.2 -2.2Z" fill={`url(#s${uid})`}/>
      <path d="M14.2 22h6.6a2.2 2.2 0 0 1 2.2 2.2v4.1a2.2 2.2 0 0 1 -2.2 2.2h-6.6a2.2 2.2 0 0 1 -2.2 -2.2v-4.1a2.2 2.2 0 0 1 2.2 -2.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12 26.2h4M19 26.2h4M17.5 22v8.5" strokeWidth=".9" style={{ stroke: "oklch(.58 .12 var(--h2))" }}/>
      <path d="M46.25 21h3.5a3.25 3.25 0 0 1 3.25 3.25v0a3.25 3.25 0 0 1 -3.25 3.25h-3.5a3.25 3.25 0 0 1 -3.25 -3.25v0a3.25 3.25 0 0 1 3.25 -3.25Z" fill={`url(#mr${uid})`}/>
      <path d="M46.25 21h3.5a3.25 3.25 0 0 1 3.25 3.25v0a3.25 3.25 0 0 1 -3.25 3.25h-3.5a3.25 3.25 0 0 1 -3.25 -3.25v0a3.25 3.25 0 0 1 3.25 -3.25Z" fill={`url(#s${uid})`}/>
      <path d="M46.25 21h3.5a3.25 3.25 0 0 1 3.25 3.25v0a3.25 3.25 0 0 1 -3.25 3.25h-3.5a3.25 3.25 0 0 1 -3.25 -3.25v0a3.25 3.25 0 0 1 3.25 -3.25Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12.5 37.5h37" stroke="#fff" strokeOpacity=".85" strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0 3.08 0 3.08 0 3.08 0 6"/>
      <path d="M12.5 43.5h15" stroke="#fff" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round"/>
      <path d="M19 18.8A5 1 0 1 0 9 18.8A5 1 0 1 0 19 18.8Z" fill="#fff" opacity="0.7"/>
      <g clipPath={`url(#cp${uid})`}>
      <path className="gl" d="M10 52 24 12h7L17 52z" fill="#fff" opacity=".5"/>
      </g>
      <g className="cs">
      <path d="M21 18.5Q21.8 22.7 26 23.5Q21.8 24.3 21 28.5Q20.2 24.3 16 23.5Q20.2 22.7 21 18.5Z" fill="#fff"/>
      </g>
      </g>
    </svg>
  );
}

