import { useId, type SVGProps } from "react";

// wallet — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function WalletIcon({ size = 32, hue = 40, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-wallet ${className}`}
      style={{ "--h": hue, "--h2": 150, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-wallet{overflow:visible}.ki-wallet *{transform-box:fill-box;transform-origin:center}.ki-wallet [transform]{transform-box:view-box;transform-origin:0 0}.ki-wallet .wl{transform-origin:50% 100%}.ki-wallet .nt{transform-origin:50% 100%}.ki-wallet:hover .wl,.ki-wallet.ki-on .wl{animation:ki-wallet-wl 1250ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-wallet:hover .nt,.ki-wallet.ki-on .nt{animation:ki-wallet-nt 1250ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-wallet:hover .cn,.ki-wallet.ki-on .cn{animation:ki-wallet-cn 950ms cubic-bezier(.45,0,.25,1) 140ms;animation-fill-mode:both}.ki-wallet:hover .sh,.ki-wallet.ki-on .sh{animation:ki-wallet-shd 1250ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-wallet-wl{0%,100%{transform:none}12%{transform:scale(1.06,.9)}28%{transform:translateY(-2px) scale(.97,1.04)}44%{transform:none}64%{transform:scale(1.04,.95)}78%{transform:scale(.99,1.01)}}@keyframes ki-wallet-nt{0%,100%{transform:none}12%{transform:translateY(2px)}32%{transform:translateY(-9px) rotate(-5deg) scale(1.03)}48%{transform:translateY(-6px) rotate(4deg)}64%{transform:translateY(1px) rotate(-1.5deg)}78%{transform:rotate(.5deg)}}@keyframes ki-wallet-cn{0%,100%{transform:none}14%{transform:translateY(-9px) scale(.2,1)}28%{transform:translateY(-16px) scale(-1,1)}42%{transform:translateY(-13px) scale(.2,1)}62%{transform:translateY(1px) scale(1.12,.88)}76%{transform:translateY(-1.5px)}88%{transform:none}}@keyframes ki-wallet-shd{0%,100%{transform:none}12%{transform:scaleX(1.06)}28%{transform:scaleX(.95)}64%{transform:scaleX(1.05)}}@media (prefers-reduced-motion:reduce){.ki-wallet *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="24" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.02" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="wl">
      <path d="M14 18h36a5 5 0 0 1 5 5v0a5 5 0 0 1 -5 5h-36a5 5 0 0 1 -5 -5v0a5 5 0 0 1 5 -5Z" fill={`url(#d${uid})`}/>
      <path d="M14 18h36a5 5 0 0 1 5 5v0a5 5 0 0 1 -5 5h-36a5 5 0 0 1 -5 -5v0a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M14 18h36a5 5 0 0 1 5 5v0a5 5 0 0 1 -5 5h-36a5 5 0 0 1 -5 -5v0a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="nt">
      <path d="M10.96 11.17L40.67 7L43.04 23.83L13.33 28Z" fill={`url(#c${uid})`}/>
      <path d="M10.96 11.17L40.67 7L43.04 23.83L13.33 28Z" fill={`url(#s${uid})`}/>
      <path d="M10.96 11.17L40.67 7L43.04 23.83L13.33 28Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19.97 8.48L49.81 11.61L48.03 28.52L18.19 25.39Z" fill={`url(#c${uid})`}/>
      <path d="M19.97 8.48L49.81 11.61L48.03 28.52L18.19 25.39Z" fill={`url(#s${uid})`}/>
      <path d="M19.97 8.48L49.81 11.61L48.03 28.52L18.19 25.39Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30.4 17a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" style={{ fill: "oklch(.6 .12 var(--h2))" }} opacity=".6"/>
      <path d="M22.69 11.28L46.56 13.79L45.31 25.72L21.44 23.21Z" style={{ stroke: "oklch(.62 .12 var(--h2))" }} strokeWidth=".9" opacity=".7"/>
      </g>
      <g className="cn">
      <path d="M42.66 17.77a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" style={{ fill: "oklch(.62 .13 70)" }}/>
      <path d="M42 17a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" style={{ fill: "oklch(.83 .15 86)" }}/>
      <path d="M42 17a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" fill={`url(#s${uid})`}/>
      <path d="M42 17a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" stroke={`url(#r${uid})`}/>
      <path d="M43.87 17a3.63 3.63 0 1 0 7.26 0a3.63 3.63 0 1 0 -7.26 0Z" style={{ stroke: "oklch(.66 .14 72)" }} strokeWidth="1"/>
      <path d="M46.93 13.67A1.76 0.88 -40 1 0 44.23 15.93A1.76 0.88 -40 1 0 46.93 13.67Z" fill="#fff" opacity="0.9"/>
      </g>
      <path d="M16 22h32a9 9 0 0 1 9 9v16a9 9 0 0 1 -9 9h-32a9 9 0 0 1 -9 -9v-16a9 9 0 0 1 9 -9Z" fill={`url(#b${uid})`}/>
      <path d="M16 22h32a9 9 0 0 1 9 9v16a9 9 0 0 1 -9 9h-32a9 9 0 0 1 -9 -9v-16a9 9 0 0 1 9 -9Z" fill={`url(#s${uid})`}/>
      <path d="M16 22h32a9 9 0 0 1 9 9v16a9 9 0 0 1 -9 9h-32a9 9 0 0 1 -9 -9v-16a9 9 0 0 1 9 -9Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16.5 25.5h31a6 6 0 0 1 6 6v15a6 6 0 0 1 -6 6h-31a6 6 0 0 1 -6 -6v-15a6 6 0 0 1 6 -6Z" style={{ stroke: "oklch(.9 .07 var(--h))" }} strokeWidth=".9" strokeDasharray="2 1.6" opacity=".75"/>
      <path d="M42.5 31h7a7.5 7.5 0 0 1 7.5 7.5v0a7.5 7.5 0 0 1 -7.5 7.5h-7a7.5 7.5 0 0 1 -7.5 -7.5v0a7.5 7.5 0 0 1 7.5 -7.5Z" fill={`url(#d${uid})`}/>
      <path d="M42.5 31h7a7.5 7.5 0 0 1 7.5 7.5v0a7.5 7.5 0 0 1 -7.5 7.5h-7a7.5 7.5 0 0 1 -7.5 -7.5v0a7.5 7.5 0 0 1 7.5 -7.5Z" fill={`url(#s${uid})`}/>
      <path d="M42.5 31h7a7.5 7.5 0 0 1 7.5 7.5v0a7.5 7.5 0 0 1 -7.5 7.5h-7a7.5 7.5 0 0 1 -7.5 -7.5v0a7.5 7.5 0 0 1 7.5 -7.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M44.3 38.5a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M44.3 38.5a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M44.3 38.5a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M47.27 36.8A1 0.6 -30 1 0 45.53 37.8A1 0.6 -30 1 0 47.27 36.8Z" fill="#fff" opacity="0.9"/>
      <path d="M20.97 26.48A5 1.3 -6 1 0 11.03 27.52A5 1.3 -6 1 0 20.97 26.48Z" fill="#fff" opacity="0.7"/>
      <path d="M12.5 36A1 4 0 1 0 10.5 36A1 4 0 1 0 12.5 36Z" fill="#fff" opacity="0.45"/>
      </g>
    </svg>
  );
}

