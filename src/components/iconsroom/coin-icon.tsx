import { useId, type SVGProps } from "react";

// coin — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CoinIcon({ size = 32, hue = 82, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-coin ${className}`}
      style={{ "--h": hue, "--h2": 70, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-coin{overflow:visible}.ki-coin *{transform-box:fill-box;transform-origin:center}.ki-coin [transform]{transform-box:view-box;transform-origin:0 0}.ki-coin .cn{transform-box:view-box;transform-origin:32px 52px}.ki-coin .gl{transform:translateX(-40px)}.ki-coin .s1{opacity:0}.ki-coin:hover .cn,.ki-coin.ki-on .cn{animation:ki-coin-flip 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-coin:hover .sh,.ki-coin.ki-on .sh{animation:ki-coin-shd 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-coin:hover .gl,.ki-coin.ki-on .gl{animation:ki-coin-gl 500ms cubic-bezier(.22,1,.36,1) 700ms;animation-fill-mode:both}.ki-coin:hover .s1,.ki-coin.ki-on .s1{animation:ki-coin-tw 600ms cubic-bezier(.22,1,.36,1) 660ms;animation-fill-mode:both}@keyframes ki-coin-flip{0%,100%{transform:none}12%{transform:translateY(1px) scale(1.08,.9)}24%{transform:translateY(-11px) scale(.35,1.05)}34%{transform:translateY(-17px) scale(-1,1)}44%{transform:translateY(-15px) scale(-.25,1)}54%{transform:translateY(-6px) scale(.85,1.02)}62%{transform:translateY(0) scale(1.1,.9)}72%{transform:translateY(-2px) scale(.98,1.02)}84%{transform:scale(1.01,.99)}}@keyframes ki-coin-shd{0%,100%{transform:none;opacity:1}12%{transform:scaleX(1.08)}34%{transform:scaleX(.55);opacity:.5}62%{transform:scaleX(1.12);opacity:1}72%{transform:scaleX(.95)}}@keyframes ki-coin-gl{0%{transform:translateX(-40px)}100%{transform:translateX(40px)}}@keyframes ki-coin-tw{0%{opacity:0;transform:scale(0) rotate(-45deg)}40%{opacity:1;transform:scale(1.3) rotate(10deg)}100%{opacity:0;transform:scale(.5) rotate(45deg)}}@media (prefers-reduced-motion:reduce){.ki-coin *{animation:none!important}}`}</style>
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
      <clipPath id={`cp${uid}`}>
      <path d="M10 30a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z"/>
      </clipPath>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="19" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="9.92" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="s1">
      <path d="M53 4.5Q53.72 8.28 57.5 9Q53.72 9.72 53 13.5Q52.28 9.72 48.5 9Q52.28 8.28 53 4.5Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="cn">
      <path d="M12 32a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" fill={`url(#d${uid})`}/>
      <path d="M10 30a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" fill={`url(#b${uid})`}/>
      <path d="M10 30a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" fill={`url(#s${uid})`}/>
      <path d="M10 30a22 22 0 1 0 44 0a22 22 0 1 0 -44 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M51.6 30h.01M51.17 34.08h.01M49.91 37.97h.01M47.86 41.52h.01M45.11 44.57h.01M41.8 46.97h.01M38.06 48.64h.01M34.05 49.49h.01M29.95 49.49h.01M25.94 48.64h.01M22.2 46.97h.01M18.89 44.57h.01M16.14 41.52h.01M14.09 37.97h.01M12.83 34.08h.01M12.4 30h.01M12.83 25.92h.01M14.09 22.03h.01M16.14 18.48h.01M18.89 15.43h.01M22.2 13.03h.01M25.94 11.36h.01M29.95 10.51h.01M34.05 10.51h.01M38.06 11.36h.01M41.8 13.03h.01M45.11 15.43h.01M47.86 18.48h.01M49.91 22.03h.01M51.17 25.92h.01" stroke="#fff" strokeOpacity=".55" strokeWidth="1.5" strokeLinecap="round"/>
      <path d="M15.5 30a16.5 16.5 0 1 0 33 0a16.5 16.5 0 1 0 -33 0Z" fill={`url(#b${uid})`}/>
      <path d="M15.5 30a16.5 16.5 0 1 0 33 0a16.5 16.5 0 1 0 -33 0Z" fill={`url(#d${uid})`} opacity=".35"/>
      <path d="M15.5 30a16.5 16.5 0 1 0 33 0a16.5 16.5 0 1 0 -33 0Z" stroke={`url(#du${uid})`} strokeWidth="1.6"/>
      <path d="M19.4 37.5a14.5 14.5 0 0 1 2.4-17.6" stroke="#fff" strokeOpacity=".5" strokeWidth="1" strokeLinecap="round"/>
      <path d="M32 20.5L34.47 26.6L41.04 27.06L35.99 31.3L37.58 37.69L32 34.2L26.42 37.69L28.01 31.3L22.96 27.06L29.53 26.6Z" stroke={`url(#du${uid})`} strokeWidth="2.2" strokeLinejoin="round" fill={`url(#du${uid})`} opacity=".8"/>
      <path d="M32 20.5L34.47 26.6L41.04 27.06L35.99 31.3L37.58 37.69L32 34.2L26.42 37.69L28.01 31.3L22.96 27.06L29.53 26.6Z" fill={`url(#bu${uid})`} opacity=".9"/>
      <path d="M32 20.5L34.47 26.6L41.04 27.06L35.99 31.3L37.58 37.69L32 34.2L26.42 37.69L28.01 31.3L22.96 27.06L29.53 26.6Z" fill={`url(#s${uid})`}/>
      <path d="M26.1 12.64A6 2.4 -40 1 0 16.9 20.36A6 2.4 -40 1 0 26.1 12.64Z" fill="#fff" opacity="0.85"/>
      <path d="M17.2 31A1.2 4.5 0 1 0 14.8 31A1.2 4.5 0 1 0 17.2 31Z" fill="#fff" opacity="0.5"/>
      <g clipPath={`url(#cp${uid})`}>
      <path className="gl" d="M14 56 34 4h6L20 56z" fill="#fff" opacity=".55"/>
      </g>
      </g>
    </svg>
  );
}

