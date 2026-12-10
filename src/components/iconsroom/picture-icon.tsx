import { useId, type SVGProps } from "react";

// picture — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PictureIcon({ size = 32, hue = 140, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-picture ${className}`}
      style={{ "--h": hue, "--h2": 205, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-picture{overflow:visible}.ki-picture *{transform-box:fill-box;transform-origin:center}.ki-picture [transform]{transform-box:view-box;transform-origin:0 0}.ki-picture .pf{transform-origin:50% 100%}.ki-picture .sp{opacity:0}.ki-picture .gl{transform:translateX(-30px)}.ki-picture:hover .pf,.ki-picture.ki-on .pf{animation:ki-picture-pf 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-picture:hover .h1,.ki-picture.ki-on .h1{animation:ki-picture-h1 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-picture:hover .h2,.ki-picture.ki-on .h2{animation:ki-picture-h2 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-picture:hover .sn,.ki-picture.ki-on .sn{animation:ki-picture-sn 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-picture:hover .gl,.ki-picture.ki-on .gl{animation:ki-picture-gl 600ms cubic-bezier(.22,1,.36,1) 550ms;animation-fill-mode:both}.ki-picture:hover .sp,.ki-picture.ki-on .sp{animation:ki-picture-sp 600ms cubic-bezier(.22,1,.36,1) 600ms;animation-fill-mode:both}.ki-picture:hover .sh,.ki-picture.ki-on .sh{animation:ki-picture-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-picture-pf{0%,100%{transform:none}12%{transform:scale(1.05,.92)}32%{transform:translateY(-8px) scale(.97,1.04) rotate(-3deg)}50%{transform:scale(1.07,.92)}62%{transform:translateY(-1.5px) scale(.99,1.02)}74%{transform:scale(1.02,.98)}86%{transform:none}}@keyframes ki-picture-h1{0%,100%{transform:none}12%{transform:translateY(-1px)}32%{transform:translateY(3px)}54%{transform:translateY(-1.5px)}68%{transform:translateY(.6px)}}@keyframes ki-picture-h2{0%,100%{transform:none}12%{transform:translateY(-1.5px)}34%{transform:translateY(6px)}56%{transform:translateY(-2.5px)}70%{transform:translateY(1px)}}@keyframes ki-picture-sn{0%,100%{transform:none}32%{transform:translateY(5px) scale(.8)}54%{transform:translateY(-2px) scale(1.18)}68%{transform:scale(.96)}80%{transform:none}}@keyframes ki-picture-gl{0%{transform:translateX(-30px)}100%{transform:translateX(34px)}}@keyframes ki-picture-sp{0%{opacity:0;transform:scale(0) rotate(-45deg)}40%{opacity:1;transform:scale(1.3) rotate(10deg)}100%{opacity:0;transform:scale(.5) rotate(45deg)}}@keyframes ki-picture-shd{0%,100%{transform:none}12%{transform:scaleX(1.06)}32%{transform:scaleX(.8);opacity:.6}50%{transform:scaleX(1.1);opacity:1}62%{transform:scaleX(.96)}}@media (prefers-reduced-motion:reduce){.ki-picture *{animation:none!important}}`}</style>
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
      <path d="M16.5 16h31a3.5 3.5 0 0 1 3.5 3.5v23a3.5 3.5 0 0 1 -3.5 3.5h-31a3.5 3.5 0 0 1 -3.5 -3.5v-23a3.5 3.5 0 0 1 3.5 -3.5Z"/>
      </clipPath>
      <linearGradient id={`sky${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" style={{ stopColor: "oklch(.78 .11 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.95 .04 var(--h2))" }}/>
      </linearGradient>
      <radialGradient id={`sun${uid}`} cx=".4" cy=".35" r=".7">
      <stop offset="0" stopColor="#fffbe6"/>
      <stop offset=".5" style={{ stopColor: "oklch(.9 .15 88)" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.78 .17 65)" }}/>
      </radialGradient>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="58" rx="24" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="57.4" rx="13.02" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="sp">
      <path d="M53 5Q53.64 8.36 57 9Q53.64 9.64 53 13Q52.36 9.64 49 9Q52.36 8.36 53 5Z" fill={`url(#w${uid})`}/>
      </g>
      <g className="pf">
      <path d="M13 8h38a8 8 0 0 1 8 8v30a8 8 0 0 1 -8 8h-38a8 8 0 0 1 -8 -8v-30a8 8 0 0 1 8 -8Z" fill={`url(#o${uid})`}/>
      <path d="M13 8h38a8 8 0 0 1 8 8v30a8 8 0 0 1 -8 8h-38a8 8 0 0 1 -8 -8v-30a8 8 0 0 1 8 -8Z" fill={`url(#s${uid})`}/>
      <path d="M13 8h38a8 8 0 0 1 8 8v30a8 8 0 0 1 -8 8h-38a8 8 0 0 1 -8 -8v-30a8 8 0 0 1 8 -8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14.5 12.5h35a5 5 0 0 1 5 5v27a5 5 0 0 1 -5 5h-35a5 5 0 0 1 -5 -5v-27a5 5 0 0 1 5 -5Z" fill={`url(#w${uid})`}/>
      <path d="M14.5 12.5h35a5 5 0 0 1 5 5v27a5 5 0 0 1 -5 5h-35a5 5 0 0 1 -5 -5v-27a5 5 0 0 1 5 -5Z" fill={`url(#s${uid})`}/>
      <path d="M14.5 12.5h35a5 5 0 0 1 5 5v27a5 5 0 0 1 -5 5h-35a5 5 0 0 1 -5 -5v-27a5 5 0 0 1 5 -5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g clipPath={`url(#cp${uid})`}>
      <path d="M12 15h40a0 0 0 0 1 0 0v32a0 0 0 0 1 0 0h-40a0 0 0 0 1 0 0v-32a0 0 0 0 1 0 0Z" fill={`url(#sky${uid})`}/>
      <g className="sn">
      <path d="M36.4 24a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z" fill={`url(#sun${uid})`}/>
      </g>
      <g className="h1">
      <path d="M10 50V44L21.5 30.5Q23.5 28 25.5 30.5L35 42 42.5 35.5Q44.5 33.8 46.5 35.5L56 44V50z" fill={`url(#d${uid})`}/>
      </g>
      <g className="h2">
      <path d="M10 50V41Q22 32.5 33 39.5T56 40.5V50z" fill={`url(#b${uid})`}/>
      <path d="M14 38.6Q22 34 29 36.6" stroke="#fff" strokeOpacity=".5" strokeWidth="1.2" strokeLinecap="round"/>
      </g>
      <path className="gl" d="M14 50 30 12h6L20 50z" fill="#fff" opacity=".35"/>
      </g>
      <path d="M16.5 16h31a3.5 3.5 0 0 1 3.5 3.5v23a3.5 3.5 0 0 1 -3.5 3.5h-31a3.5 3.5 0 0 1 -3.5 -3.5v-23a3.5 3.5 0 0 1 3.5 -3.5Z" stroke="#000" strokeOpacity=".12" strokeWidth="1"/>
      <path d="M16.46 10.87A4.5 1.2 -8 1 0 7.54 12.13A4.5 1.2 -8 1 0 16.46 10.87Z" fill="#fff" opacity="0.65"/>
      <path d="M40.63 21.85A1.3 0.9 -30 1 0 38.37 23.15A1.3 0.9 -30 1 0 40.63 21.85Z" fill="#fff" opacity="0.8"/>
      </g>
    </svg>
  );
}

