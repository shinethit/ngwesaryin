import { useId, type SVGProps } from "react";

// price-tag — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PriceTagIcon({ size = 32, hue = 140, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-price-tag ${className}`}
      style={{ "--h": hue, "--h2": 85, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-price-tag{overflow:visible}.ki-price-tag *{transform-box:fill-box;transform-origin:center}.ki-price-tag [transform]{transform-box:view-box;transform-origin:0 0}.ki-price-tag .tg{transform-box:view-box;transform-origin:32px 19px}.ki-price-tag .sp{opacity:0}.ki-price-tag:hover .tg,.ki-price-tag.ki-on .tg{animation:ki-price-tag-swing 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-price-tag:hover .dl,.ki-price-tag.ki-on .dl{animation:ki-price-tag-pop 600ms cubic-bezier(.45,0,.25,1) 300ms;animation-fill-mode:both}.ki-price-tag:hover .sp,.ki-price-tag.ki-on .sp{animation:ki-price-tag-tw 600ms cubic-bezier(.22,1,.36,1) 420ms;animation-fill-mode:both}.ki-price-tag:hover .sh,.ki-price-tag.ki-on .sh{animation:ki-price-tag-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-price-tag-swing{0%,100%{transform:none}10%{transform:rotate(9deg)}30%{transform:rotate(-22deg)}48%{transform:rotate(14deg)}63%{transform:rotate(-8deg)}77%{transform:rotate(4deg)}89%{transform:rotate(-1.5deg)}}@keyframes ki-price-tag-pop{0%,100%{transform:none}40%{transform:scale(1.25)}65%{transform:scale(.94)}82%{transform:scale(1.03)}}@keyframes ki-price-tag-tw{0%{opacity:0;transform:scale(0) rotate(-45deg)}40%{opacity:1;transform:scale(1.3) rotate(10deg)}100%{opacity:0;transform:scale(.5) rotate(45deg)}}@keyframes ki-price-tag-shd{0%,100%{transform:none}10%{transform:translateX(-3px)}30%{transform:translateX(7px) scaleX(.9)}48%{transform:translateX(-4px)}63%{transform:translateX(2px)}}@media (prefers-reduced-motion:reduce){.ki-price-tag *{animation:none!important}}`}</style>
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
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="16" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="8.06" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="sp">
      <path d="M48 8Q48.64 11.36 52 12Q48.64 12.64 48 16Q47.36 12.64 44 12Q47.36 11.36 48 8Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="tg">
      <path d="M30.4 10.9a4.4 4.4 0 0 1 6.2 0l9.4 9.4a5 5 0 0 1 1.5 3.6V52.5a5 5 0 0 1-5 5H24.5a5 5 0 0 1-5-5V23.9a5 5 0 0 1 1.5-3.6z" fill={`url(#d${uid})`}/>
      <path d="M28.9 9.4a4.4 4.4 0 0 1 6.2 0l9.4 9.4a5 5 0 0 1 1.5 3.6V51a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V22.4a5 5 0 0 1 1.5-3.6z" fill={`url(#b${uid})`}/>
      <path d="M28.9 9.4a4.4 4.4 0 0 1 6.2 0l9.4 9.4a5 5 0 0 1 1.5 3.6V51a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V22.4a5 5 0 0 1 1.5-3.6z" fill={`url(#s${uid})`}/>
      <path d="M28.9 9.4a4.4 4.4 0 0 1 6.2 0l9.4 9.4a5 5 0 0 1 1.5 3.6V51a5 5 0 0 1-5 5H23a5 5 0 0 1-5-5V22.4a5 5 0 0 1 1.5-3.6z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28.4 19a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" fill={`url(#mr${uid})`}/>
      <path d="M28.4 19a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M28.4 19a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30.1 19a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" style={{ fill: "oklch(.3 .05 var(--h))" }}/>
      <g className="dl">
      <path d="M37 31.5c-.9-2-2.8-3-5.1-3-3 0-5 1.5-5 3.8 0 5.3 10.4 2.7 10.4 8.4 0 2.4-2.3 4-5.3 4-2.5 0-4.5-1.1-5.4-3.2M32 25.5v22.5" stroke="#fff" strokeWidth="3" strokeLinecap="round"/>
      </g>
      <path d="M23 26A1.2 5 0 1 0 20.6 26A1.2 5 0 1 0 23 26Z" fill="#fff" opacity="0.6"/>
      <path d="M27.62 12.38A3 1 -45 1 0 23.38 16.62A3 1 -45 1 0 27.62 12.38Z" fill="#fff" opacity="0.7"/>
      </g>
      <path d="M32 18.5c-1.2-5.5-5.5-10.5-13-13.5" strokeWidth="1.6" strokeLinecap="round" style={{ stroke: "oklch(.78 .06 80)" }}/>
    </svg>
  );
}

