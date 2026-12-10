import { useId, type SVGProps } from "react";

// speaker — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SpeakerIcon({ size = 32, hue = 95, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-speaker ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-speaker{overflow:visible}.ki-speaker *{transform-box:fill-box;transform-origin:center}.ki-speaker [transform]{transform-box:view-box;transform-origin:0 0}.ki-speaker .cb{transform-origin:50% 100%}.ki-speaker .r1,.ki-speaker .r2{opacity:0;transform-box:view-box;transform-origin:32px 38px}.ki-speaker:hover .cn,.ki-speaker.ki-on .cn{animation:ki-speaker-cn 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-speaker:hover .cb,.ki-speaker.ki-on .cb{animation:ki-speaker-cb 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-speaker:hover .r1,.ki-speaker.ki-on .r1{animation:ki-speaker-ring 700ms cubic-bezier(.22,1,.36,1) 220ms;animation-fill-mode:both}.ki-speaker:hover .r2,.ki-speaker.ki-on .r2{animation:ki-speaker-ring 700ms cubic-bezier(.22,1,.36,1) 500ms;animation-fill-mode:both}.ki-speaker:hover .sh,.ki-speaker.ki-on .sh{animation:ki-speaker-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-speaker-cn{0%,100%{transform:none}10%{transform:scale(.88)}20%{transform:scale(1.13)}32%{transform:scale(.93)}44%{transform:scale(1.1)}55%{transform:scale(.96)}66%{transform:scale(1.04)}78%{transform:scale(.99)}}@keyframes ki-speaker-cb{0%,100%{transform:none}10%{transform:scale(.99,1.01)}20%{transform:scale(1.03,.96)}32%{transform:none}44%{transform:scale(1.02,.97)}56%{transform:none}}@keyframes ki-speaker-ring{0%{opacity:0;transform:scale(.9)}15%{opacity:1}100%{opacity:0;transform:scale(1.62)}}@keyframes ki-speaker-shd{0%,100%{transform:none}20%{transform:scaleX(1.06)}44%{transform:scaleX(1.04)}}@media (prefers-reduced-motion:reduce){.ki-speaker *{animation:none!important}}`}</style>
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
      <g className="r1">
      <path d="M18.07 28.25A17 17 0 0 0 18.07 47.75M45.93 28.25A17 17 0 0 1 45.93 47.75" stroke={`url(#b${uid})`} strokeWidth="2.6" strokeLinecap="round"/>
      </g>
      <g className="r2">
      <path d="M18.07 28.25A17 17 0 0 0 18.07 47.75M45.93 28.25A17 17 0 0 1 45.93 47.75" stroke={`url(#b${uid})`} strokeWidth="2.2" strokeLinecap="round"/>
      </g>
      <g className="cb">
      <path d="M21 5h22a8 8 0 0 1 8 8v35a8 8 0 0 1 -8 8h-22a8 8 0 0 1 -8 -8v-35a8 8 0 0 1 8 -8Z" fill={`url(#q${uid})`}/>
      <path d="M21 5h22a8 8 0 0 1 8 8v35a8 8 0 0 1 -8 8h-22a8 8 0 0 1 -8 -8v-35a8 8 0 0 1 8 -8Z" fill={`url(#s${uid})`}/>
      <path d="M21 5h22a8 8 0 0 1 8 8v35a8 8 0 0 1 -8 8h-22a8 8 0 0 1 -8 -8v-35a8 8 0 0 1 8 -8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M22.1 10A3.6 1 0 1 0 14.9 10A3.6 1 0 1 0 22.1 10Z" fill="#fff" opacity="0.45"/>
      <path d="M25.5 17a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" fill={`url(#mr${uid})`}/>
      <path d="M25.5 17a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" fill={`url(#s${uid})`}/>
      <path d="M25.5 17a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" fill={`url(#q${uid})`}/>
      <path d="M28 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" fill={`url(#s${uid})`}/>
      <path d="M28 17a4 4 0 1 0 8 0a4 4 0 1 0 -8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31.73 14.95A1.3 0.8 -30 1 0 29.47 16.25A1.3 0.8 -30 1 0 31.73 14.95Z" fill="#fff" opacity="0.85"/>
      <path d="M18 38a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z" fill={`url(#mr${uid})`}/>
      <path d="M18 38a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z" fill={`url(#s${uid})`}/>
      <path d="M18 38a14 14 0 1 0 28 0a14 14 0 1 0 -28 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="cn">
      <path d="M20.4 38a11.6 11.6 0 1 0 23.2 0a11.6 11.6 0 1 0 -23.2 0Z" fill={`url(#q${uid})`}/>
      <path d="M21.8 38a10.2 10.2 0 1 0 20.4 0a10.2 10.2 0 1 0 -20.4 0Z" fill={`url(#b${uid})`}/>
      <path d="M21.8 38a10.2 10.2 0 1 0 20.4 0a10.2 10.2 0 1 0 -20.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M21.8 38a10.2 10.2 0 1 0 20.4 0a10.2 10.2 0 1 0 -20.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25 38a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" stroke="#000" strokeOpacity=".1" strokeWidth="1"/>
      <path d="M27.6 38a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0 -8.8 0Z" fill={`url(#d${uid})`}/>
      <path d="M27.6 38a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0 -8.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M27.6 38a4.4 4.4 0 1 0 8.8 0a4.4 4.4 0 1 0 -8.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31.61 35.38A1.6 1 -35 1 0 28.99 37.22A1.6 1 -35 1 0 31.61 35.38Z" fill="#fff" opacity="0.9"/>
      <path d="M28.12 29.88A3 1.3 -45 1 0 23.88 34.12A3 1.3 -45 1 0 28.12 29.88Z" fill="#fff" opacity="0.55"/>
      </g>
      <path d="M16.3 51.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M16.3 51.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M16.3 51.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M45.3 51.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M45.3 51.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M45.3 51.5a1.2 1.2 0 1 0 2.4 0a1.2 1.2 0 1 0 -2.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

