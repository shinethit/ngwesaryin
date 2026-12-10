import { useId, type SVGProps } from "react";

// diamond — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function DiamondIcon({ size = 32, hue = 205, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-diamond ${className}`}
      style={{ "--h": hue, "--h2": 285, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-diamond{overflow:visible}.ki-diamond *{transform-box:fill-box;transform-origin:center}.ki-diamond [transform]{transform-box:view-box;transform-origin:0 0}.ki-diamond .dm{transform-box:view-box;transform-origin:32px 56px}.ki-diamond .gl{transform:translateX(-36px)}.ki-diamond .s1,.ki-diamond .s2,.ki-diamond .s3{opacity:0}.ki-diamond:hover .dm,.ki-diamond.ki-on .dm{animation:ki-diamond-dm 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-diamond:hover .sh,.ki-diamond.ki-on .sh{animation:ki-diamond-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-diamond:hover .gl,.ki-diamond.ki-on .gl{animation:ki-diamond-gl 550ms cubic-bezier(.22,1,.36,1) 300ms;animation-fill-mode:both}.ki-diamond:hover .s1,.ki-diamond.ki-on .s1{animation:ki-diamond-tw 700ms cubic-bezier(.22,1,.36,1) 380ms;animation-fill-mode:both}.ki-diamond:hover .s2,.ki-diamond.ki-on .s2{animation:ki-diamond-tw 700ms cubic-bezier(.22,1,.36,1) 500ms;animation-fill-mode:both}.ki-diamond:hover .s3,.ki-diamond.ki-on .s3{animation:ki-diamond-tw 700ms cubic-bezier(.22,1,.36,1) 600ms;animation-fill-mode:both}@keyframes ki-diamond-dm{0%,100%{transform:none}12%{transform:translateY(1px) scale(1.07,.9)}34%{transform:translateY(-8px) rotate(-8deg) scale(.96,1.06)}52%{transform:translateY(-5px) rotate(6deg) scale(1.03)}68%{transform:translateY(0) rotate(-2deg) scale(1.04,.96)}82%{transform:rotate(1deg)}}@keyframes ki-diamond-shd{0%,100%{transform:none;opacity:1}12%{transform:scaleX(1.08)}34%{transform:scaleX(.7);opacity:.55}68%{transform:scaleX(1.06);opacity:1}}@keyframes ki-diamond-gl{0%{transform:translateX(-36px)}100%{transform:translateX(40px)}}@keyframes ki-diamond-tw{0%{opacity:0;transform:scale(0) rotate(-45deg)}40%{opacity:1;transform:scale(1.3) rotate(10deg)}100%{opacity:0;transform:scale(.5) rotate(45deg)}}@media (prefers-reduced-motion:reduce){.ki-diamond *{animation:none!important}}`}</style>
      <defs>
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
      <path d="M7 23 18 10.5H46L57 23 32 56Z"/>
      </clipPath>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="16" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="8.06" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="s1">
      <path d="M52 3.5Q52.72 7.28 56.5 8Q52.72 8.72 52 12.5Q51.28 8.72 47.5 8Q51.28 7.28 52 3.5Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="s2">
      <path d="M9 8.8Q9.51 11.49 12.2 12Q9.51 12.51 9 15.2Q8.49 12.51 5.8 12Q8.49 11.49 9 8.8Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="s3">
      <path d="M51 39Q51.48 41.52 54 42Q51.48 42.48 51 45Q50.52 42.48 48 42Q50.52 41.52 51 39Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="dm">
      <path d="M7 23L18 10.5L46 10.5L57 23L32 56Z" stroke={`url(#du${uid})`} strokeWidth="3.5" strokeLinejoin="round" fill={`url(#du${uid})`}/>
      <path d="M7 23L18 10.5L21 23Z" fill={`url(#c${uid})`} opacity="1"/>
      <path d="M18 10.5L32 10.5L21 23Z" fill={`url(#bu${uid})`} opacity="1"/>
      <path d="M32 10.5L43 23L21 23Z" fill={`url(#c${uid})`} opacity="0.75"/>
      <path d="M32 10.5L46 10.5L43 23Z" fill={`url(#du${uid})`} opacity="1"/>
      <path d="M46 10.5L57 23L43 23Z" fill={`url(#du${uid})`} opacity="0.85"/>
      <path d="M7 23L21 23L32 56Z" fill={`url(#bu${uid})`} opacity="1"/>
      <path d="M21 23L43 23L32 56Z" fill={`url(#c${uid})`} opacity="0.8"/>
      <path d="M43 23L57 23L32 56Z" fill={`url(#du${uid})`} opacity="1"/>
      <path d="M7 23h50M18 10.5 21 23 32 56 43 23 46 10.5M32 10.5 21 23M32 10.5 43 23" stroke="#fff" strokeOpacity=".45" strokeWidth=".9" strokeLinejoin="round"/>
      <path d="M7 23L18 10.5L46 10.5L57 23L32 56Z" fill={`url(#s${uid})`} opacity=".7"/>
      <path d="M7 23L18 10.5L46 10.5L57 23L32 56Z" stroke={`url(#r${uid})`} strokeWidth="1" strokeLinejoin="round"/>
      <g clipPath={`url(#cp${uid})`}>
      <path className="gl" d="M6 56 26 4h6L12 56z" fill="#fff" opacity=".6"/>
      </g>
      <path d="M22.6 13.31A3.4 1.2 -40 1 0 17.4 17.69A3.4 1.2 -40 1 0 22.6 13.31Z" fill="#fff" opacity="0.9"/>
      </g>
    </svg>
  );
}

