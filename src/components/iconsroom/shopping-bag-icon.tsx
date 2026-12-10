import { useId, type SVGProps } from "react";

// shopping-bag — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ShoppingBagIcon({ size = 32, hue = 318, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-shopping-bag ${className}`}
      style={{ "--h": hue, "--h2": 80, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-shopping-bag{overflow:visible}.ki-shopping-bag *{transform-box:fill-box;transform-origin:center}.ki-shopping-bag [transform]{transform-box:view-box;transform-origin:0 0}.ki-shopping-bag .bg{transform-origin:50% 100%}.ki-shopping-bag .hb{transform-origin:50% 100%}.ki-shopping-bag:hover .bg,.ki-shopping-bag.ki-on .bg{animation:ki-shopping-bag-hop 1150ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-shopping-bag:hover .hb,.ki-shopping-bag.ki-on .hb{animation:ki-shopping-bag-hnd 1150ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-shopping-bag:hover .sh,.ki-shopping-bag.ki-on .sh{animation:ki-shopping-bag-shd 1150ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-shopping-bag-hop{0%,100%{transform:none}12%{transform:scale(1.08,.9)}34%{transform:translateY(-12px) scale(.95,1.06) rotate(-3deg)}54%{transform:translateY(0) scale(1.12,.88)}68%{transform:translateY(-3px) scale(.97,1.03)}82%{transform:scale(1.02,.98)}}@keyframes ki-shopping-bag-hnd{0%,100%{transform:none}12%{transform:rotate(5deg)}36%{transform:scaleY(.86) rotate(-14deg)}56%{transform:rotate(16deg)}70%{transform:rotate(-8deg)}84%{transform:rotate(3deg)}}@keyframes ki-shopping-bag-shd{0%,100%{transform:none;opacity:1}12%{transform:scaleX(1.08)}34%{transform:scaleX(.6);opacity:.5}54%{transform:scaleX(1.15);opacity:1}68%{transform:scaleX(.92)}}@media (prefers-reduced-motion:reduce){.ki-shopping-bag *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="bg">
      <path d="M28 24v-8a6 6 0 0 1 12 0v8" strokeWidth="2.4" strokeLinecap="round" style={{ stroke: "oklch(.55 .1 var(--h2))" }}/>
      <path d="M14.5 22h35l3.4 30.4a4.6 4.6 0 0 1-4.6 5.1H15.7a4.6 4.6 0 0 1-4.6-5.1z" fill={`url(#b${uid})`}/>
      <path d="M14.5 22h35l3.4 30.4a4.6 4.6 0 0 1-4.6 5.1H15.7a4.6 4.6 0 0 1-4.6-5.1z" fill={`url(#s${uid})`}/>
      <path d="M14.5 22h35l3.4 30.4a4.6 4.6 0 0 1-4.6 5.1H15.7a4.6 4.6 0 0 1-4.6-5.1z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M42.5 22h7l3.4 30.4a4.6 4.6 0 0 1-4.6 5.1h-3z" fill={`url(#d${uid})`} opacity=".55"/>
      <path d="M14.5 22h35l.75 6.6H13.75z" fill={`url(#d${uid})`}/>
      <path d="M14.5 22h35l.75 6.6H13.75z" fill={`url(#s${uid})`}/>
      <path d="M14.5 22h35l.75 6.6H13.75z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M22.1 25.3a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#mr${uid})`}/>
      <path d="M22.1 25.3a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M22.1 25.3a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38.1 25.3a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#mr${uid})`}/>
      <path d="M38.1 25.3a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M38.1 25.3a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25 42a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#w${uid})`}/>
      <path d="M25 42a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" fill={`url(#s${uid})`}/>
      <path d="M25 42a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 37.8Q32.67 41.33 36.2 42Q32.67 42.67 32 46.2Q31.33 42.67 27.8 42Q31.33 41.33 32 37.8Z" fill={`url(#c${uid})`}/>
      <path d="M19.8 36.09A1.3 6 4 1 0 17.2 35.91A1.3 6 4 1 0 19.8 36.09Z" fill="#fff" opacity="0.55"/>
      <path d="M22.2 24.6A3.2 0.9 0 1 0 15.8 24.6A3.2 0.9 0 1 0 22.2 24.6Z" fill="#fff" opacity="0.7"/>
      <g className="hb">
      <path d="M24 25.3V17a8 8 0 0 1 16 0v8.3" strokeWidth="3" strokeLinecap="round" style={{ stroke: "oklch(.8 .13 var(--h2))" }}/>
      <path d="M23 18.5a8.6 8.6 0 0 1 5-8" stroke="#fff" strokeWidth="1" strokeLinecap="round" opacity=".8"/>
      </g>
      </g>
    </svg>
  );
}

