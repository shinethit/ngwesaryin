import { useId, type SVGProps } from "react";

// heart — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function HeartIcon({ size = 32, hue = 8, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-heart ${className}`}
      style={{ "--h": hue, "--h2": 340, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-heart{overflow:visible}.ki-heart *{transform-box:fill-box;transform-origin:center}.ki-heart [transform]{transform-box:view-box;transform-origin:0 0}.ki-heart .ht{transform-origin:50% 92%}.ki-heart .m1,.ki-heart .m2{opacity:0}.ki-heart:hover .ht,.ki-heart.ki-on .ht{animation:ki-heart-pump 1000ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-heart:hover .sh,.ki-heart.ki-on .sh{animation:ki-heart-shd 1000ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-heart:hover .m1,.ki-heart.ki-on .m1{animation:ki-heart-fly1 900ms cubic-bezier(.22,1,.36,1) 250ms;animation-fill-mode:both}.ki-heart:hover .m2,.ki-heart.ki-on .m2{animation:ki-heart-fly2 900ms cubic-bezier(.22,1,.36,1) 380ms;animation-fill-mode:both}@keyframes ki-heart-pump{0%,100%{transform:none}12%{transform:scale(1.07,.88)}26%{transform:scale(.9,1.14) translateY(-3px)}40%{transform:scale(1.15,.9)}54%{transform:scale(.95,1.06)}68%{transform:scale(1.04,.97)}82%{transform:scale(.99,1.01)}}@keyframes ki-heart-shd{0%,100%{transform:none}12%{transform:scaleX(1.08)}26%{transform:scaleX(.8)}40%{transform:scaleX(1.12)}}@keyframes ki-heart-fly1{0%{opacity:0;transform:translate(-8px,22px) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(0,0) scale(1.1)}}@keyframes ki-heart-fly2{0%{opacity:0;transform:translate(8px,22px) scale(.3)}25%{opacity:1}100%{opacity:0;transform:translate(0,0) scale(1.1)}}@media (prefers-reduced-motion:reduce){.ki-heart *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="18" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="9.3" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="m1">
      <path d="M44 11.5c0 0-6-3.6-6-7.4 0-2 1.6-3.5 3.4-3.5 1.2 0 2.1.6 2.6 1.6.5-1 1.4-1.6 2.6-1.6 1.8 0 3.4 1.5 3.4 3.5 0 3.8-6 7.4-6 7.4z" fill={`url(#b${uid})`}/>
      <path d="M44 11.5c0 0-6-3.6-6-7.4 0-2 1.6-3.5 3.4-3.5 1.2 0 2.1.6 2.6 1.6.5-1 1.4-1.6 2.6-1.6 1.8 0 3.4 1.5 3.4 3.5 0 3.8-6 7.4-6 7.4z" fill={`url(#s${uid})`}/>
      <path d="M44 11.5c0 0-6-3.6-6-7.4 0-2 1.6-3.5 3.4-3.5 1.2 0 2.1.6 2.6 1.6.5-1 1.4-1.6 2.6-1.6 1.8 0 3.4 1.5 3.4 3.5 0 3.8-6 7.4-6 7.4z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="m2">
      <path d="M20 11.5c0 0-5-3-5-6.2 0-1.7 1.3-2.9 2.8-2.9 1 0 1.8.5 2.2 1.3.4-.8 1.2-1.3 2.2-1.3 1.5 0 2.8 1.2 2.8 2.9 0 3.2-5 6.2-5 6.2z" fill={`url(#c${uid})`}/>
      <path d="M20 11.5c0 0-5-3-5-6.2 0-1.7 1.3-2.9 2.8-2.9 1 0 1.8.5 2.2 1.3.4-.8 1.2-1.3 2.2-1.3 1.5 0 2.8 1.2 2.8 2.9 0 3.2-5 6.2-5 6.2z" fill={`url(#s${uid})`}/>
      <path d="M20 11.5c0 0-5-3-5-6.2 0-1.7 1.3-2.9 2.8-2.9 1 0 1.8.5 2.2 1.3.4-.8 1.2-1.3 2.2-1.3 1.5 0 2.8 1.2 2.8 2.9 0 3.2-5 6.2-5 6.2z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="ht">
      <path d="M32 55S7.5 41.4 7.5 24c0-8.3 6.2-13.9 13.4-13.9 4.7 0 8.7 2.4 11.1 6.3 2.4-3.9 6.4-6.3 11.1-6.3 7.2 0 13.4 5.6 13.4 13.9C56.5 41.4 32 55 32 55z" fill={`url(#b${uid})`}/>
      <path d="M32 55S7.5 41.4 7.5 24c0-8.3 6.2-13.9 13.4-13.9 4.7 0 8.7 2.4 11.1 6.3 2.4-3.9 6.4-6.3 11.1-6.3 7.2 0 13.4 5.6 13.4 13.9C56.5 41.4 32 55 32 55z" fill={`url(#s${uid})`}/>
      <path d="M32 55S7.5 41.4 7.5 24c0-8.3 6.2-13.9 13.4-13.9 4.7 0 8.7 2.4 11.1 6.3 2.4-3.9 6.4-6.3 11.1-6.3 7.2 0 13.4 5.6 13.4 13.9C56.5 41.4 32 55 32 55z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23.21 16.46A5.5 2.8 -40 1 0 14.79 23.54A5.5 2.8 -40 1 0 23.21 16.46Z" fill="#fff" opacity="0.75"/>
      <path d="M16.9 27A1.4 1.4 0 1 0 14.1 27A1.4 1.4 0 1 0 16.9 27Z" fill="#fff" opacity="0.6"/>
      </g>
    </svg>
  );
}

