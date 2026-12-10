import { useId, type SVGProps } from "react";

// cart — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CartIcon({ size = 32, hue = 172, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-cart ${className}`}
      style={{ "--h": hue, "--h2": 40, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-cart{overflow:visible}.ki-cart *{transform-box:fill-box;transform-origin:center}.ki-cart [transform]{transform-box:view-box;transform-origin:0 0}.ki-cart .ct{transform-origin:50% 100%}.ki-cart .it{transform-origin:50% 100%}.ki-cart:hover .ct,.ki-cart.ki-on .ct{animation:ki-cart-roll 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-cart:hover .w1,.ki-cart.ki-on .w1{animation:ki-cart-spin 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-cart:hover .w2,.ki-cart.ki-on .w2{animation:ki-cart-spin 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-cart:hover .it,.ki-cart.ki-on .it{animation:ki-cart-jig 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-cart:hover .sh,.ki-cart.ki-on .sh{animation:ki-cart-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-cart-roll{0%,100%{transform:none;opacity:1}12%{transform:translateX(-3.5px) rotate(2deg)}36%{transform:translateX(30px) rotate(-3deg);opacity:0}37%{transform:translateX(-30px) rotate(-3deg);opacity:0}64%{transform:translateX(2.5px) rotate(-2.5deg);opacity:1}76%{transform:translateX(-1px) rotate(1.2deg)}88%{transform:rotate(-.4deg)}}@keyframes ki-cart-spin{0%{transform:none}12%{transform:rotate(-70deg)}64%{transform:rotate(700deg)}76%{transform:rotate(730deg)}100%{transform:rotate(720deg)}}@keyframes ki-cart-jig{0%,100%{transform:none}12%{transform:translateX(1.5px)}36%,37%{transform:translateX(-3px) rotate(-6deg)}64%{transform:translateX(1px) rotate(3deg)}72%{transform:translateY(-4px) rotate(5deg)}82%{transform:translateY(0) scale(1.04,.96)}90%{transform:rotate(-1deg)}}@keyframes ki-cart-shd{0%,100%{transform:none;opacity:1}12%{transform:translateX(-3.5px)}36%{transform:translateX(30px);opacity:0}37%{transform:translateX(-30px);opacity:0}64%{transform:translateX(2.5px);opacity:1}76%{transform:translateX(-1px)}}@media (prefers-reduced-motion:reduce){.ki-cart *{animation:none!important}}`}</style>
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
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
      </radialGradient>
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
      </radialGradient>
      <linearGradient id={`mx${uid}`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6d737d"/>
      <stop offset=".22" stopColor="#eef0f3"/>
      <stop offset=".42" stopColor="#a4aab3"/>
      <stop offset=".66" stopColor="#fafbfc"/>
      <stop offset="1" stopColor="#5e646e"/>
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
      <ellipse cx="33.5" cy="57" rx="22" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="56.4" rx="11.78" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="ct">
      <g className="it">
      <path d="M23 6h9a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-9a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2Z" fill={`url(#c${uid})`}/>
      <path d="M23 6h9a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-9a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M23 6h9a2 2 0 0 1 2 2v9a2 2 0 0 1 -2 2h-9a2 2 0 0 1 -2 -2v-9a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27.5 6v13" style={{ stroke: "oklch(.92 .06 var(--h2))" }} strokeWidth="2"/>
      <path d="M25.1 9A1.6 0.8 0 1 0 21.9 9A1.6 0.8 0 1 0 25.1 9Z" fill="#fff" opacity="0.8"/>
      <path d="M36 12.5a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#w${uid})`}/>
      <path d="M36 12.5a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" fill={`url(#s${uid})`}/>
      <path d="M36 12.5a6 6 0 1 0 12 0a6 6 0 1 0 -12 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M42 6.8c.6-2.4 2.6-3.6 4.8-3.4-.4 2.2-2.4 3.6-4.8 3.4z" fill={`url(#d${uid})`}/>
      <path d="M42 6.8c.6-2.4 2.6-3.6 4.8-3.4-.4 2.2-2.4 3.6-4.8 3.4z" fill={`url(#s${uid})`}/>
      <path d="M42 6.8c.6-2.4 2.6-3.6 4.8-3.4-.4 2.2-2.4 3.6-4.8 3.4z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M40.88 8.84A1.8 1 -40 1 0 38.12 11.16A1.8 1 -40 1 0 40.88 8.84Z" fill="#fff" opacity="0.9"/>
      </g>
      <path d="M23 40v8.5M46 40v8.5" stroke={`url(#mx${uid})`} strokeWidth="2.4" strokeLinecap="round"/>
      <path d="M14 16.5h40.8a2 2 0 0 1 1.9 2.6l-4.3 14.8a3 3 0 0 1-2.9 2.2H19.7z" fill={`url(#b${uid})`}/>
      <path d="M14 16.5h40.8a2 2 0 0 1 1.9 2.6l-4.3 14.8a3 3 0 0 1-2.9 2.2H19.7z" fill={`url(#s${uid})`}/>
      <path d="M14 16.5h40.8a2 2 0 0 1 1.9 2.6l-4.3 14.8a3 3 0 0 1-2.9 2.2H19.7z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24 18.5l1.5 16M32 18.5v16M40 18.5l-1 16M48 18.5l-2 16M16 25.5h38.5" stroke="#fff" strokeOpacity=".38" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M18.96 19.72A1 3.5 -16 1 0 17.04 20.28A1 3.5 -16 1 0 18.96 19.72Z" fill="#fff" opacity="0.7"/>
      <path d="M5.5 10.5h4.2c1.2 0 2.2.8 2.6 1.9L19.8 38a3 3 0 0 0 2.9 2.2h26.5" stroke={`url(#mx${uid})`} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M5.3 8.3h2.4a2.3 2.3 0 0 1 2.3 2.3v0a2.3 2.3 0 0 1 -2.3 2.3h-2.4a2.3 2.3 0 0 1 -2.3 -2.3v0a2.3 2.3 0 0 1 2.3 -2.3Z" fill={`url(#d${uid})`}/>
      <path d="M5.3 8.3h2.4a2.3 2.3 0 0 1 2.3 2.3v0a2.3 2.3 0 0 1 -2.3 2.3h-2.4a2.3 2.3 0 0 1 -2.3 -2.3v0a2.3 2.3 0 0 1 2.3 -2.3Z" fill={`url(#s${uid})`}/>
      <path d="M5.3 8.3h2.4a2.3 2.3 0 0 1 2.3 2.3v0a2.3 2.3 0 0 1 -2.3 2.3h-2.4a2.3 2.3 0 0 1 -2.3 -2.3v0a2.3 2.3 0 0 1 2.3 -2.3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="w1">
      <path d="M18.4 50.5a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z" fill={`url(#q${uid})`}/>
      <path d="M18.4 50.5a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M18.4 50.5a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M21 50.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M21 50.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#s${uid})`}/>
      <path d="M21 50.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23 46.3v2" stroke="#fff" strokeOpacity=".75" strokeWidth="1.3" strokeLinecap="round"/>
      </g>
      <g className="w2">
      <path d="M41.4 50.5a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z" fill={`url(#q${uid})`}/>
      <path d="M41.4 50.5a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M41.4 50.5a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M44 50.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M44 50.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#s${uid})`}/>
      <path d="M44 50.5a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M46 46.3v2" stroke="#fff" strokeOpacity=".75" strokeWidth="1.3" strokeLinecap="round"/>
      </g>
      </g>
    </svg>
  );
}

