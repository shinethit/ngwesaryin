import { useId, type SVGProps } from "react";

// check — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CheckIcon({ size = 32, hue = 150, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-check ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-check{overflow:visible}.ki-check *{transform-box:fill-box;transform-origin:center}.ki-check [transform]{transform-box:view-box;transform-origin:0 0}.ki-check .ck{stroke-dasharray:1}.ki-check .gl{transform:translateX(-40px)}.ki-check:hover .bd,.ki-check.ki-on .bd{animation:ki-check-pop 900ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-check:hover .sh,.ki-check.ki-on .sh{animation:ki-check-shd 900ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-check:hover .ck,.ki-check.ki-on .ck{animation:ki-check-draw 320ms cubic-bezier(.6,0,.3,1) 220ms;animation-fill-mode:both}.ki-check:hover .gl,.ki-check.ki-on .gl{animation:ki-check-sweep 600ms cubic-bezier(.22,1,.36,1) 400ms;animation-fill-mode:both}@keyframes ki-check-pop{0%,100%{transform:none}14%{transform:scale(.84)}40%{transform:scale(1.12)}58%{transform:scale(.96)}76%{transform:scale(1.02)}}@keyframes ki-check-shd{0%,100%{transform:none}14%{transform:scaleX(.85)}40%{transform:scaleX(1.12)}}@keyframes ki-check-draw{0%{stroke-dashoffset:1}100%{stroke-dashoffset:0}}@keyframes ki-check-sweep{0%{transform:translateX(-40px)}100%{transform:translateX(40px)}}@media (prefers-reduced-motion:reduce){.ki-check *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <path d="M9 30a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z"/>
      </clipPath>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="19" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="9.92" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="bd">
      <path d="M9 30a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z" fill={`url(#b${uid})`}/>
      <path d="M9 30a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z" fill={`url(#s${uid})`}/>
      <path d="M9 30a23 23 0 1 0 46 0a23 23 0 1 0 -46 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g clipPath={`url(#cp${uid})`}>
      <path className="gl" d="M10 60 36 0h9L19 60z" fill="#fff" opacity=".45"/>
      </g>
      <path d="M25.1 13.64A6 2.6 -40 1 0 15.9 21.36A6 2.6 -40 1 0 25.1 13.64Z" fill="#fff" opacity="0.7"/>
      <path className="ck" pathLength="1" d="M20.5 30.5l7.8 7.8L44 22.8" stroke="#fff" strokeWidth="5.5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
    </svg>
  );
}

