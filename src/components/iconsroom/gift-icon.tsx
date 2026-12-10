import { useId, type SVGProps } from "react";

// gift — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function GiftIcon({ size = 32, hue = 345, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-gift ${className}`}
      style={{ "--h": hue, "--h2": 75, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-gift{overflow:visible}.ki-gift *{transform-box:fill-box;transform-origin:center}.ki-gift [transform]{transform-box:view-box;transform-origin:0 0}.ki-gift .bx{transform-origin:50% 100%}.ki-gift .ld{transform-origin:50% 100%}.ki-gift .s1,.ki-gift .s2,.ki-gift .s3{opacity:0}.ki-gift:hover .bx,.ki-gift.ki-on .bx{animation:ki-gift-bx 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-gift:hover .ld,.ki-gift.ki-on .ld{animation:ki-gift-ld 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-gift:hover .s1,.ki-gift.ki-on .s1{animation:ki-gift-sp 700ms cubic-bezier(.22,1,.36,1) 300ms;animation-fill-mode:both}.ki-gift:hover .s2,.ki-gift.ki-on .s2{animation:ki-gift-sp 700ms cubic-bezier(.22,1,.36,1) 380ms;animation-fill-mode:both}.ki-gift:hover .s3,.ki-gift.ki-on .s3{animation:ki-gift-sp 700ms cubic-bezier(.22,1,.36,1) 460ms;animation-fill-mode:both}@keyframes ki-gift-bx{0%,100%{transform:none}14%{transform:scale(1.07,.88)}32%{transform:scale(.96,1.05)}48%{transform:none}}@keyframes ki-gift-ld{0%,100%{transform:none}14%{transform:translateY(3px)}32%{transform:translateY(-13px) rotate(-9deg)}50%{transform:translateY(-11px) rotate(7deg)}70%{transform:translateY(0) rotate(-1deg)}82%{transform:translateY(-1.5px)}}@keyframes ki-gift-sp{0%{opacity:0;transform:translateY(14px) scale(0)}40%{opacity:1;transform:translateY(0) scale(1.3) rotate(20deg)}100%{opacity:0;transform:translateY(-4px) scale(.5) rotate(60deg)}}@media (prefers-reduced-motion:reduce){.ki-gift *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="23" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="12.4" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="s1">
      <path d="M14 8Q14.64 11.36 18 12Q14.64 12.64 14 16Q13.36 12.64 10 12Q13.36 11.36 14 8Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="s2">
      <path d="M52 5.5Q52.72 9.28 56.5 10Q52.72 10.72 52 14.5Q51.28 10.72 47.5 10Q51.28 9.28 52 5.5Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="s3">
      <path d="M32 1Q32.48 3.52 35 4Q32.48 4.48 32 7Q31.52 4.48 29 4Q31.52 3.52 32 1Z" fill={`url(#c${uid})`}/>
      </g>
      <g className="bx">
      <path d="M16 31h32a6 6 0 0 1 6 6v14a6 6 0 0 1 -6 6h-32a6 6 0 0 1 -6 -6v-14a6 6 0 0 1 6 -6Z" fill={`url(#b${uid})`}/>
      <path d="M16 31h32a6 6 0 0 1 6 6v14a6 6 0 0 1 -6 6h-32a6 6 0 0 1 -6 -6v-14a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M16 31h32a6 6 0 0 1 6 6v14a6 6 0 0 1 -6 6h-32a6 6 0 0 1 -6 -6v-14a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28 31h8a0 0 0 0 1 0 0v26a0 0 0 0 1 0 0h-8a0 0 0 0 1 0 0v-26a0 0 0 0 1 0 0Z" fill={`url(#c${uid})`}/>
      <path d="M28 31h8a0 0 0 0 1 0 0v26a0 0 0 0 1 0 0h-8a0 0 0 0 1 0 0v-26a0 0 0 0 1 0 0Z" fill={`url(#s${uid})`}/>
      <path d="M28 31h8a0 0 0 0 1 0 0v26a0 0 0 0 1 0 0h-8a0 0 0 0 1 0 0v-26a0 0 0 0 1 0 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17.3 37A1.3 4 0 1 0 14.7 37A1.3 4 0 1 0 17.3 37Z" fill="#fff" opacity="0.6"/>
      </g>
      <g className="ld">
      <path d="M32 21.5c-2.5-7.5-12.5-12.5-14.6-6.5-1.4 4.1 6 7.1 14.6 6.5z" fill={`url(#c${uid})`}/>
      <path d="M32 21.5c-2.5-7.5-12.5-12.5-14.6-6.5-1.4 4.1 6 7.1 14.6 6.5z" fill={`url(#s${uid})`}/>
      <path d="M32 21.5c-2.5-7.5-12.5-12.5-14.6-6.5-1.4 4.1 6 7.1 14.6 6.5z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 21.5c2.5-7.5 12.5-12.5 14.6-6.5 1.4 4.1-6 7.1-14.6 6.5z" fill={`url(#c${uid})`}/>
      <path d="M32 21.5c2.5-7.5 12.5-12.5 14.6-6.5 1.4 4.1-6 7.1-14.6 6.5z" fill={`url(#s${uid})`}/>
      <path d="M32 21.5c2.5-7.5 12.5-12.5 14.6-6.5 1.4 4.1-6 7.1-14.6 6.5z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M13 21h38a6 6 0 0 1 6 6v0a6 6 0 0 1 -6 6h-38a6 6 0 0 1 -6 -6v0a6 6 0 0 1 6 -6Z" fill={`url(#b${uid})`}/>
      <path d="M13 21h38a6 6 0 0 1 6 6v0a6 6 0 0 1 -6 6h-38a6 6 0 0 1 -6 -6v0a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M13 21h38a6 6 0 0 1 6 6v0a6 6 0 0 1 -6 6h-38a6 6 0 0 1 -6 -6v0a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28 21h8a0 0 0 0 1 0 0v12a0 0 0 0 1 0 0h-8a0 0 0 0 1 0 0v-12a0 0 0 0 1 0 0Z" fill={`url(#c${uid})`}/>
      <path d="M28 21h8a0 0 0 0 1 0 0v12a0 0 0 0 1 0 0h-8a0 0 0 0 1 0 0v-12a0 0 0 0 1 0 0Z" fill={`url(#s${uid})`}/>
      <path d="M28 21h8a0 0 0 0 1 0 0v12a0 0 0 0 1 0 0h-8a0 0 0 0 1 0 0v-12a0 0 0 0 1 0 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18 25A4 1.3 0 1 0 10 25A4 1.3 0 1 0 18 25Z" fill="#fff" opacity="0.8"/>
      </g>
    </svg>
  );
}

