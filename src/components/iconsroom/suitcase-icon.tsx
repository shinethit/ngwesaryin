import { useId, type SVGProps } from "react";

// suitcase — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SuitcaseIcon({ size = 32, hue = 170, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-suitcase ${className}`}
      style={{ "--h": hue, "--h2": 75, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-suitcase{overflow:visible}.ki-suitcase *{transform-box:fill-box;transform-origin:center}.ki-suitcase [transform]{transform-box:view-box;transform-origin:0 0}.ki-suitcase .sc-sc{transform-origin:50% 100%}.ki-suitcase .sc-tg{transform-box:view-box;transform-origin:15px 21px}.ki-suitcase:hover .sc-sc,.ki-suitcase.ki-on .sc-sc{animation:ki-suitcase-hop 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-suitcase:hover .sc-hd,.ki-suitcase.ki-on .sc-hd{animation:ki-suitcase-ext 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-suitcase:hover .sc-tg,.ki-suitcase.ki-on .sc-tg{animation:ki-suitcase-swing 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-suitcase:hover .sh,.ki-suitcase.ki-on .sh{animation:ki-suitcase-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-suitcase-hop{0%,100%{transform:none}10%{transform:scale(1.06,.92)}28%{transform:translateY(-9px) scale(.96,1.05)}42%{transform:translateY(0) scale(1.1,.9)}54%{transform:scale(.97,1.03)}66%{transform:scale(1.01,.99)}78%{transform:none}}@keyframes ki-suitcase-ext{0%,10%,100%{transform:none}28%{transform:translateY(2px)}42%{transform:translateY(-1px)}48%{transform:none}60%{transform:translateY(-10.5px)}67%{transform:translateY(-8px)}74%,88%{transform:translateY(-9px)}}@keyframes ki-suitcase-swing{0%,100%{transform:none}10%{transform:rotate(-6deg)}28%{transform:rotate(16deg)}44%{transform:rotate(-18deg)}58%{transform:rotate(10deg)}72%{transform:rotate(-5deg)}86%{transform:rotate(2deg)}}@keyframes ki-suitcase-shd{0%,100%{transform:none;opacity:1}10%{transform:scaleX(1.06)}28%{transform:scaleX(.7);opacity:.55}42%{transform:scaleX(1.12);opacity:1}54%{transform:none}}@media (prefers-reduced-motion:reduce){.ki-suitcase *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`c${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.98 0.0595 var(--h2))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.87 0.136 var(--h2))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.68 0.17 var(--h2))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.6 0.1615 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.68 0.14450000000000002 var(--h2))" }}/>
      </radialGradient>
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
      </radialGradient>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
      </linearGradient>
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
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="22" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.78" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="sc-sc">
      <path d="M14.3 55a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" fill={`url(#q${uid})`}/>
      <path d="M14.3 55a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M14.3 55a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M44.3 55a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" fill={`url(#q${uid})`}/>
      <path d="M44.3 55a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M44.3 55a2.7 2.7 0 1 0 5.4 0a2.7 2.7 0 1 0 -5.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="sc-hd">
      <path d="M24.5 15h0a1.5 1.5 0 0 1 1.5 1.5v18a1.5 1.5 0 0 1 -1.5 1.5h0a1.5 1.5 0 0 1 -1.5 -1.5v-18a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#mx${uid})`}/>
      <path d="M24.5 15h0a1.5 1.5 0 0 1 1.5 1.5v18a1.5 1.5 0 0 1 -1.5 1.5h0a1.5 1.5 0 0 1 -1.5 -1.5v-18a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M24.5 15h0a1.5 1.5 0 0 1 1.5 1.5v18a1.5 1.5 0 0 1 -1.5 1.5h0a1.5 1.5 0 0 1 -1.5 -1.5v-18a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M39.5 15h0a1.5 1.5 0 0 1 1.5 1.5v18a1.5 1.5 0 0 1 -1.5 1.5h0a1.5 1.5 0 0 1 -1.5 -1.5v-18a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#mx${uid})`}/>
      <path d="M39.5 15h0a1.5 1.5 0 0 1 1.5 1.5v18a1.5 1.5 0 0 1 -1.5 1.5h0a1.5 1.5 0 0 1 -1.5 -1.5v-18a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M39.5 15h0a1.5 1.5 0 0 1 1.5 1.5v18a1.5 1.5 0 0 1 -1.5 1.5h0a1.5 1.5 0 0 1 -1.5 -1.5v-18a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M22.75 12.5h18.5a2.75 2.75 0 0 1 2.75 2.75v0a2.75 2.75 0 0 1 -2.75 2.75h-18.5a2.75 2.75 0 0 1 -2.75 -2.75v0a2.75 2.75 0 0 1 2.75 -2.75Z" fill={`url(#q${uid})`}/>
      <path d="M22.75 12.5h18.5a2.75 2.75 0 0 1 2.75 2.75v0a2.75 2.75 0 0 1 -2.75 2.75h-18.5a2.75 2.75 0 0 1 -2.75 -2.75v0a2.75 2.75 0 0 1 2.75 -2.75Z" fill={`url(#s${uid})`}/>
      <path d="M22.75 12.5h18.5a2.75 2.75 0 0 1 2.75 2.75v0a2.75 2.75 0 0 1 -2.75 2.75h-18.5a2.75 2.75 0 0 1 -2.75 -2.75v0a2.75 2.75 0 0 1 2.75 -2.75Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28 13.9A3 0.7 0 1 0 22 13.9A3 0.7 0 1 0 28 13.9Z" fill="#fff" opacity="0.6"/>
      </g>
      <path d="M18 19.5h28a8 8 0 0 1 8 8v18a8 8 0 0 1 -8 8h-28a8 8 0 0 1 -8 -8v-18a8 8 0 0 1 8 -8Z" fill={`url(#b${uid})`}/>
      <path d="M18 19.5h28a8 8 0 0 1 8 8v18a8 8 0 0 1 -8 8h-28a8 8 0 0 1 -8 -8v-18a8 8 0 0 1 8 -8Z" fill={`url(#s${uid})`}/>
      <path d="M18 19.5h28a8 8 0 0 1 8 8v18a8 8 0 0 1 -8 8h-28a8 8 0 0 1 -8 -8v-18a8 8 0 0 1 8 -8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14 24.5v24M50 24.5v24" style={{ stroke: "oklch(.5 .1 var(--h))" }} strokeOpacity=".35" strokeWidth="1.6" strokeLinecap="round"/>
      <path d="M18.2 19.5h3.1a1.2 1.2 0 0 1 1.2 1.2v31.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-31.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#o${uid})`}/>
      <path d="M18.2 19.5h3.1a1.2 1.2 0 0 1 1.2 1.2v31.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-31.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M18.2 19.5h3.1a1.2 1.2 0 0 1 1.2 1.2v31.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-31.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M42.7 19.5h3.1a1.2 1.2 0 0 1 1.2 1.2v31.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-31.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#o${uid})`}/>
      <path d="M42.7 19.5h3.1a1.2 1.2 0 0 1 1.2 1.2v31.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-31.6a1.2 1.2 0 0 1 1.2 -1.2Z" fill={`url(#s${uid})`}/>
      <path d="M42.7 19.5h3.1a1.2 1.2 0 0 1 1.2 1.2v31.6a1.2 1.2 0 0 1 -1.2 1.2h-3.1a1.2 1.2 0 0 1 -1.2 -1.2v-31.6a1.2 1.2 0 0 1 1.2 -1.2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17.3 33h4.9a1.3 1.3 0 0 1 1.3 1.3v2a1.3 1.3 0 0 1 -1.3 1.3h-4.9a1.3 1.3 0 0 1 -1.3 -1.3v-2a1.3 1.3 0 0 1 1.3 -1.3Z" fill={`url(#m${uid})`}/>
      <path d="M17.3 33h4.9a1.3 1.3 0 0 1 1.3 1.3v2a1.3 1.3 0 0 1 -1.3 1.3h-4.9a1.3 1.3 0 0 1 -1.3 -1.3v-2a1.3 1.3 0 0 1 1.3 -1.3Z" fill={`url(#s${uid})`}/>
      <path d="M17.3 33h4.9a1.3 1.3 0 0 1 1.3 1.3v2a1.3 1.3 0 0 1 -1.3 1.3h-4.9a1.3 1.3 0 0 1 -1.3 -1.3v-2a1.3 1.3 0 0 1 1.3 -1.3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M41.8 33h4.9a1.3 1.3 0 0 1 1.3 1.3v2a1.3 1.3 0 0 1 -1.3 1.3h-4.9a1.3 1.3 0 0 1 -1.3 -1.3v-2a1.3 1.3 0 0 1 1.3 -1.3Z" fill={`url(#m${uid})`}/>
      <path d="M41.8 33h4.9a1.3 1.3 0 0 1 1.3 1.3v2a1.3 1.3 0 0 1 -1.3 1.3h-4.9a1.3 1.3 0 0 1 -1.3 -1.3v-2a1.3 1.3 0 0 1 1.3 -1.3Z" fill={`url(#s${uid})`}/>
      <path d="M41.8 33h4.9a1.3 1.3 0 0 1 1.3 1.3v2a1.3 1.3 0 0 1 -1.3 1.3h-4.9a1.3 1.3 0 0 1 -1.3 -1.3v-2a1.3 1.3 0 0 1 1.3 -1.3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27 41a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z" fill={`url(#c${uid})`}/>
      <path d="M27 41a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z" fill={`url(#s${uid})`}/>
      <path d="M27 41a5 5 0 1 0 10 0a5 5 0 1 0 -10 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 38.2Q32.45 40.55 34.8 41Q32.45 41.45 32 43.8Q31.55 41.45 29.2 41Q31.55 40.55 32 38.2Z" fill="#fff" opacity=".85"/>
      <path d="M35 23.5A5 1.1 0 1 0 25 23.5A5 1.1 0 1 0 35 23.5Z" fill="#fff" opacity="0.75"/>
      <path d="M14 28A1 3.5 0 1 0 12 28A1 3.5 0 1 0 14 28Z" fill="#fff" opacity="0.5"/>
      <g className="sc-tg">
      <path d="M15 21Q11.5 23 9.6 28.6" style={{ stroke: "oklch(.45 .02 60)" }} strokeWidth="1.1" strokeLinecap="round"/>
      <path d="M7.4 27.5h4.6a2.4 2.4 0 0 1 2.4 2.4v7.7a2.4 2.4 0 0 1 -2.4 2.4h-4.6a2.4 2.4 0 0 1 -2.4 -2.4v-7.7a2.4 2.4 0 0 1 2.4 -2.4Z" fill={`url(#p${uid})`}/>
      <path d="M7.4 27.5h4.6a2.4 2.4 0 0 1 2.4 2.4v7.7a2.4 2.4 0 0 1 -2.4 2.4h-4.6a2.4 2.4 0 0 1 -2.4 -2.4v-7.7a2.4 2.4 0 0 1 2.4 -2.4Z" fill={`url(#s${uid})`}/>
      <path d="M7.4 27.5h4.6a2.4 2.4 0 0 1 2.4 2.4v7.7a2.4 2.4 0 0 1 -2.4 2.4h-4.6a2.4 2.4 0 0 1 -2.4 -2.4v-7.7a2.4 2.4 0 0 1 2.4 -2.4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M8.5 30.2a1.1 1.1 0 1 0 2.2 0a1.1 1.1 0 1 0 -2.2 0Z" style={{ fill: "oklch(.5 .03 60)" }}/>
      <path d="M7.6 34h5M7.6 36.6h3.6" style={{ stroke: "oklch(.62 .1 var(--h))" }} strokeWidth="1.1" strokeLinecap="round"/>
      </g>
      </g>
    </svg>
  );
}

