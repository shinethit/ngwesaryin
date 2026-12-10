import { useId, type SVGProps } from "react";

// key — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function KeyIcon({ size = 32, hue = 82, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-key ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-key{overflow:visible}.ki-key *{transform-box:fill-box;transform-origin:center}.ki-key [transform]{transform-box:view-box;transform-origin:0 0}.ki-key .ky-ky{transform-origin:50% 50%}.ki-key .ky-rg{transform-box:view-box;transform-origin:14px 27px}.ki-key:hover .ky-ky,.ki-key.ki-on .ky-ky{animation:ki-key-turn 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-key:hover .ky-rg,.ki-key.ki-on .ky-rg{animation:ki-key-jingle 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-key:hover .sh,.ki-key.ki-on .sh{animation:ki-key-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-key-turn{0%,100%{transform:none}10%{transform:translateX(-2.5px)}24%{transform:translateX(3px) scale(1.03,.97)}34%{transform:translateX(3px) scaleY(.12)}42%{transform:translateX(3px) scaleY(-1.06)}50%,58%{transform:translateX(3px) scaleY(-1)}68%{transform:translateX(3px) scaleY(.12)}78%{transform:translateX(3px) scaleY(1.06)}88%{transform:translateX(1px) scaleY(.98)}}@keyframes ki-key-jingle{0%,100%{transform:none}10%{transform:translateX(-2.5px) rotate(6deg)}24%{transform:translateX(3px) rotate(-12deg)}42%{transform:translateX(3px) rotate(14deg)}58%{transform:translateX(3px) rotate(-8deg)}78%{transform:translateX(3px) rotate(7deg)}90%{transform:translateX(1px) rotate(-2deg)}}@keyframes ki-key-shd{0%,100%{transform:none}10%{transform:translateX(-2px)}24%,78%{transform:translateX(2.5px)}34%,68%{transform:translateX(2.5px) scaleX(.96)}}@media (prefers-reduced-motion:reduce){.ki-key *{animation:none!important}}`}</style>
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
      <ellipse cx="31.5" cy="59" rx="20" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="30.8" cy="58.4" rx="10.54" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="ky-rg">
      <path d="M7 34a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" stroke={`url(#mx${uid})`} strokeWidth="2.2"/>
      <path d="M7 34a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z" stroke={`url(#r${uid})`} strokeWidth=".8"/>
      <path d="M12.5 40h3a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-3a4 4 0 0 1 -4 -4v-8a4 4 0 0 1 4 -4Z" fill={`url(#o${uid})`}/>
      <path d="M12.5 40h3a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-3a4 4 0 0 1 -4 -4v-8a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M12.5 40h3a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-3a4 4 0 0 1 -4 -4v-8a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12.6 43.4a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z" style={{ fill: "oklch(.32 .05 50)" }}/>
      <path d="M11.2 47.5h5.6M11.2 50.5h4" stroke="#6b3d18" strokeOpacity=".35" strokeWidth="1" strokeLinecap="round"/>
      <path d="M14 41v2.4" stroke={`url(#mx${uid})`} strokeWidth="2"/>
      </g>
      <g className="ky-ky">
      <path d="M8 26a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z M14.7 26a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0 -8.6 0Z" fill={`url(#b${uid})`} fillRule="evenodd"/>
      <path d="M8 26a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z M14.7 26a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0 -8.6 0Z" fill={`url(#s${uid})`} fillRule="evenodd"/>
      <path d="M8 26a11 11 0 1 0 22 0a11 11 0 1 0 -22 0Z M14.7 26a4.3 4.3 0 1 0 8.6 0a4.3 4.3 0 1 0 -8.6 0Z" stroke={`url(#r${uid})`} strokeWidth="1" fillRule="evenodd"/>
      <path d="M28 23H54.5A1.5 1.5 0 0 1 56 24.5V27.5A1.5 1.5 0 0 1 54.5 29H28Z" fill={`url(#b${uid})`}/>
      <path d="M28 23H54.5A1.5 1.5 0 0 1 56 24.5V27.5A1.5 1.5 0 0 1 54.5 29H28Z" fill={`url(#s${uid})`}/>
      <path d="M28 23H54.5A1.5 1.5 0 0 1 56 24.5V27.5A1.5 1.5 0 0 1 54.5 29H28Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M41 28H54V31H51V35.5A1 1 0 0 1 50 36.5H47.6V33.5H45V35.6A1 1 0 0 1 44 36.6H42A1 1 0 0 1 41 35.6Z" fill={`url(#d${uid})`}/>
      <path d="M41 28H54V31H51V35.5A1 1 0 0 1 50 36.5H47.6V33.5H45V35.6A1 1 0 0 1 44 36.6H42A1 1 0 0 1 41 35.6Z" fill={`url(#s${uid})`}/>
      <path d="M41 28H54V31H51V35.5A1 1 0 0 1 50 36.5H47.6V33.5H45V35.6A1 1 0 0 1 44 36.6H42A1 1 0 0 1 41 35.6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M29.1 21h0.8a1.6 1.6 0 0 1 1.6 1.6v6.8a1.6 1.6 0 0 1 -1.6 1.6h-0.8a1.6 1.6 0 0 1 -1.6 -1.6v-6.8a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#d${uid})`}/>
      <path d="M29.1 21h0.8a1.6 1.6 0 0 1 1.6 1.6v6.8a1.6 1.6 0 0 1 -1.6 1.6h-0.8a1.6 1.6 0 0 1 -1.6 -1.6v-6.8a1.6 1.6 0 0 1 1.6 -1.6Z" fill={`url(#s${uid})`}/>
      <path d="M29.1 21h0.8a1.6 1.6 0 0 1 1.6 1.6v6.8a1.6 1.6 0 0 1 -1.6 1.6h-0.8a1.6 1.6 0 0 1 -1.6 -1.6v-6.8a1.6 1.6 0 0 1 1.6 -1.6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17.06 16.93A4 1.6 -40 1 0 10.94 22.07A4 1.6 -40 1 0 17.06 16.93Z" fill="#fff" opacity="0.85"/>
      <path d="M48 24.2A8 0.7 0 1 0 32 24.2A8 0.7 0 1 0 48 24.2Z" fill="#fff" opacity="0.75"/>
      </g>
    </svg>
  );
}

