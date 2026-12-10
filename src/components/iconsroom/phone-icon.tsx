import { useId, type SVGProps } from "react";

// phone — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PhoneIcon({ size = 32, hue = 340, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-phone ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-phone{overflow:visible}.ki-phone *{transform-box:fill-box;transform-origin:center}.ki-phone [transform]{transform-box:view-box;transform-origin:0 0}.ki-phone .bs{transform-origin:50% 100%}.ki-phone .cd{transform-origin:50% 100%}.ki-phone .hs{transform-origin:50% 100%}.ki-phone:hover .bs,.ki-phone.ki-on .bs{animation:ki-phone-bs 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-phone:hover .hs,.ki-phone.ki-on .hs{animation:ki-phone-hs 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-phone:hover .cd,.ki-phone.ki-on .cd{animation:ki-phone-cd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-phone:hover .sh,.ki-phone.ki-on .sh{animation:ki-phone-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-phone-bs{0%,100%{transform:none}8%{transform:scale(1.03,.95)}14%{transform:rotate(-3deg)}20%{transform:rotate(3deg)}26%{transform:rotate(-3deg)}32%{transform:rotate(2.5deg)}38%{transform:rotate(-1.5deg)}46%{transform:none}80%{transform:scale(1.04,.95)}90%{transform:none}}@keyframes ki-phone-hs{0%,100%{transform:none}8%{transform:translateY(1px)}14%{transform:translateY(-4px) rotate(-6deg)}20%{transform:translateY(-1px) rotate(5deg)}26%{transform:translateY(-4px) rotate(-5deg)}32%{transform:translateY(-1px) rotate(4deg)}38%{transform:translateY(-3px) rotate(-3deg)}46%{transform:none}58%{transform:translateY(-11px) rotate(-7deg)}70%{transform:translateY(-9.5px) rotate(-5deg)}80%{transform:translateY(.5px) rotate(1deg) scale(1.03,.94)}90%{transform:translateY(-1px)}}@keyframes ki-phone-cd{0%,100%{transform:none}14%,26%{transform:scaleY(1.12)}20%,32%{transform:scaleY(1.03)}46%{transform:none}58%{transform:scaleY(1.32)}70%{transform:scaleY(1.27)}80%{transform:none}}@keyframes ki-phone-shd{0%,100%{transform:none}14%{transform:translateX(-1.5px)}20%{transform:translateX(1.5px)}26%{transform:translateX(-1.5px)}32%{transform:translateX(1px)}80%{transform:scaleX(1.06)}}@media (prefers-reduced-motion:reduce){.ki-phone *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="25" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.64" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="bs">
      <g className="cd">
      <path d="M9.6 25.5c-3 2.5 1 3.6-1.6 6s1.4 3.6-1.2 6 1.4 3.6-1.2 6 1.6 3.2.4 6" stroke="#2c2d33" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <path d="M16 25h2a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-3a2 2 0 0 1 2 -2Z" fill={`url(#d${uid})`}/>
      <path d="M16 25h2a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-3a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M16 25h2a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-3a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M46 25h2a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-3a2 2 0 0 1 2 -2Z" fill={`url(#d${uid})`}/>
      <path d="M46 25h2a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-3a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M46 25h2a2 2 0 0 1 2 2v3a2 2 0 0 1 -2 2h-2a2 2 0 0 1 -2 -2v-3a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17 30h30c3 0 5 2 5.8 4.8l3.6 15.7c.6 2.8-1.3 5.5-4.3 5.5H11.9c-3 0-4.9-2.7-4.3-5.5l3.6-15.7C12 32 14 30 17 30z" fill={`url(#b${uid})`}/>
      <path d="M17 30h30c3 0 5 2 5.8 4.8l3.6 15.7c.6 2.8-1.3 5.5-4.3 5.5H11.9c-3 0-4.9-2.7-4.3-5.5l3.6-15.7C12 32 14 30 17 30z" fill={`url(#s${uid})`}/>
      <path d="M17 30h30c3 0 5 2 5.8 4.8l3.6 15.7c.6 2.8-1.3 5.5-4.3 5.5H11.9c-3 0-4.9-2.7-4.3-5.5l3.6-15.7C12 32 14 30 17 30z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.79 33.8A3.5 1.1 -20 1 0 12.21 36.2A3.5 1.1 -20 1 0 18.79 33.8Z" fill="#fff" opacity="0.7"/>
      <path d="M23.4 44a8.6 8.6 0 1 0 17.2 0a8.6 8.6 0 1 0 -17.2 0Z" fill={`url(#mr${uid})`}/>
      <path d="M23.4 44a8.6 8.6 0 1 0 17.2 0a8.6 8.6 0 1 0 -17.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M23.4 44a8.6 8.6 0 1 0 17.2 0a8.6 8.6 0 1 0 -17.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25.1 44a6.9 6.9 0 1 0 13.8 0a6.9 6.9 0 1 0 -13.8 0Z" fill={`url(#w${uid})`}/>
      <path d="M25.1 44a6.9 6.9 0 1 0 13.8 0a6.9 6.9 0 1 0 -13.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M25.1 44a6.9 6.9 0 1 0 13.8 0a6.9 6.9 0 1 0 -13.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M26.78 41.65a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0ZM28.79 39.78a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0ZM31.5 39.35a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0ZM33.99 40.51a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0ZM35.41 42.86a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0ZM35.27 45.61a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0ZM33.61 47.8a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0ZM31.01 48.7a1.15 1.15 0 1 0 2.3 0a1.15 1.15 0 1 0 -2.3 0Z" fill="#34363d"/>
      <path d="M29.8 44a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" fill={`url(#b${uid})`}/>
      <path d="M29.8 44a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M29.8 44a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="hs">
      <path d="M12 26.5c-3 0-4.5-2-4.2-4.6L8.6 17c.5-2.6 2.6-4 5-4h36.8c2.4 0 4.5 1.4 5 4l.8 4.9c.3 2.6-1.2 4.6-4.2 4.6h-6.5c-2 0-3.2-1.2-3.4-3l-.2-2.5H22.1l-.2 2.5c-.2 1.8-1.4 3-3.4 3z" fill={`url(#b${uid})`}/>
      <path d="M12 26.5c-3 0-4.5-2-4.2-4.6L8.6 17c.5-2.6 2.6-4 5-4h36.8c2.4 0 4.5 1.4 5 4l.8 4.9c.3 2.6-1.2 4.6-4.2 4.6h-6.5c-2 0-3.2-1.2-3.4-3l-.2-2.5H22.1l-.2 2.5c-.2 1.8-1.4 3-3.4 3z" fill={`url(#s${uid})`}/>
      <path d="M12 26.5c-3 0-4.5-2-4.2-4.6L8.6 17c.5-2.6 2.6-4 5-4h36.8c2.4 0 4.5 1.4 5 4l.8 4.9c.3 2.6-1.2 4.6-4.2 4.6h-6.5c-2 0-3.2-1.2-3.4-3l-.2-2.5H22.1l-.2 2.5c-.2 1.8-1.4 3-3.4 3z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20.99 15.25A5 1.2 -4 1 0 11.01 15.95A5 1.2 -4 1 0 20.99 15.25Z" fill="#fff" opacity="0.8"/>
      </g>
      </g>
    </svg>
  );
}

