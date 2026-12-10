import { useId, type SVGProps } from "react";

// gamepad — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function GamepadIcon({ size = 32, hue = 262, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-gamepad ${className}`}
      style={{ "--h": hue, "--h2": 48, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-gamepad{overflow:visible}.ki-gamepad *{transform-box:fill-box;transform-origin:center}.ki-gamepad [transform]{transform-box:view-box;transform-origin:0 0}.ki-gamepad .gp{transform-origin:50% 60%}.ki-gamepad:hover .gp,.ki-gamepad.ki-on .gp{animation:ki-gamepad-gp 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-gamepad:hover .b1,.ki-gamepad.ki-on .b1{animation:ki-gamepad-pr 250ms cubic-bezier(.45,0,.25,1) 260ms;animation-fill-mode:both}.ki-gamepad:hover .dp,.ki-gamepad.ki-on .dp{animation:ki-gamepad-pr 250ms cubic-bezier(.45,0,.25,1) 360ms;animation-fill-mode:both}.ki-gamepad:hover .b2,.ki-gamepad.ki-on .b2{animation:ki-gamepad-pr 250ms cubic-bezier(.45,0,.25,1) 460ms;animation-fill-mode:both}.ki-gamepad:hover .sh,.ki-gamepad.ki-on .sh{animation:ki-gamepad-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-gamepad-gp{0%,100%{transform:none}10%{transform:rotate(4deg) scale(.96)}24%{transform:translateY(-3px) rotate(-7deg)}34%{transform:translateY(-2px) rotate(5deg)}42%{transform:translateY(-1px) rotate(-4deg)}50%{transform:rotate(3deg)}58%{transform:rotate(-2deg)}68%{transform:scale(1.05,.95)}80%{transform:scale(.99,1.01)}}@keyframes ki-gamepad-pr{0%,100%{transform:none}40%{transform:scale(.72)}}@keyframes ki-gamepad-shd{0%,100%{transform:none}10%{transform:scaleX(1.04)}24%{transform:translateX(-2px) scaleX(.9)}34%{transform:translateX(2px) scaleX(.92)}68%{transform:scaleX(1.06)}}@media (prefers-reduced-motion:reduce){.ki-gamepad *{animation:none!important}}`}</style>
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
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`k${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#f4f4f6" }}/>
      <stop offset="0.4" style={{ stopColor: "#d9dadf" }}/>
      <stop offset="0.78" style={{ stopColor: "#b3b5bd" }}/>
      <stop offset="0.92" style={{ stopColor: "#a2a4ad" }}/>
      <stop offset="1" style={{ stopColor: "#b8bac2" }}/>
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
      <ellipse cx="33.5" cy="58" rx="25" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="57.4" rx="13.64" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="gp">
      <path d="M14 17h7a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-7a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#q${uid})`}/>
      <path d="M14 17h7a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-7a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M14 17h7a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-7a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M43 17h7a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-7a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#q${uid})`}/>
      <path d="M43 17h7a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-7a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M43 17h7a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-7a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19.4 19.8L44.6 19.8C51.8 19.8 55.4 24.3 56.3 30.6L59 44.1C59.9 49.5 54.5 53.1 50.9 49.5L45.5 44.1L18.5 44.1L13.1 49.5C9.5 53.1 4.1 49.5 5 44.1L7.7 30.6C8.6 24.3 12.2 19.8 19.4 19.8Z" fill={`url(#b${uid})`}/>
      <path d="M19.4 19.8L44.6 19.8C51.8 19.8 55.4 24.3 56.3 30.6L59 44.1C59.9 49.5 54.5 53.1 50.9 49.5L45.5 44.1L18.5 44.1L13.1 49.5C9.5 53.1 4.1 49.5 5 44.1L7.7 30.6C8.6 24.3 12.2 19.8 19.4 19.8Z" fill={`url(#s${uid})`}/>
      <path d="M19.4 19.8L44.6 19.8C51.8 19.8 55.4 24.3 56.3 30.6L59 44.1C59.9 49.5 54.5 53.1 50.9 49.5L45.5 44.1L18.5 44.1L13.1 49.5C9.5 53.1 4.1 49.5 5 44.1L7.7 30.6C8.6 24.3 12.2 19.8 19.4 19.8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.08 23.1A4.5 1.4 -25 1 0 9.92 26.9A4.5 1.4 -25 1 0 18.08 23.1Z" fill="#fff" opacity="0.75"/>
      <path d="M9.58 36.21A1 3.6 12 1 0 7.62 35.79A1 3.6 12 1 0 9.58 36.21Z" fill="#fff" opacity="0.45"/>
      <g className="dp">
      <path d="M17.5 28a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v3.5H24a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-3.5V38a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-3.5H14a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1h3.5z" fill={`url(#q${uid})`} stroke={`url(#q${uid})`} strokeWidth="1.4" strokeLinejoin="round"/>
      <path d="M17.5 28a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v3.5H24a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1h-3.5V38a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-3.5H14a1 1 0 0 1-1-1v-1a1 1 0 0 1 1-1h3.5z" fill={`url(#s${uid})`}/>
      </g>
      <g className="b1">
      <path d="M42.5 28.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" fill={`url(#c${uid})`}/>
      <path d="M42.5 28.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" fill={`url(#s${uid})`}/>
      <path d="M42.5 28.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M47 33a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" fill={`url(#w${uid})`}/>
      <path d="M47 33a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" fill={`url(#s${uid})`}/>
      <path d="M47 33a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="b2">
      <path d="M42.5 37.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" fill={`url(#c${uid})`}/>
      <path d="M42.5 37.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" fill={`url(#s${uid})`}/>
      <path d="M42.5 37.5a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M38 33a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" fill={`url(#w${uid})`}/>
      <path d="M38 33a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" fill={`url(#s${uid})`}/>
      <path d="M38 33a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0 -5 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M22.1 40.5a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" fill={`url(#mr${uid})`}/>
      <path d="M22.1 40.5a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M22.1 40.5a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23.3 40.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" fill={`url(#q${uid})`}/>
      <path d="M23.3 40.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M23.3 40.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M35.1 40.5a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" fill={`url(#mr${uid})`}/>
      <path d="M35.1 40.5a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M35.1 40.5a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M36.3 40.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" fill={`url(#q${uid})`}/>
      <path d="M36.3 40.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M36.3 40.5a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28.5 27.5h1.4a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-1.4a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1Z" fill={`url(#k${uid})`}/>
      <path d="M28.5 27.5h1.4a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-1.4a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M28.5 27.5h1.4a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-1.4a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M34 27.5h1.4a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-1.4a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1Z" fill={`url(#k${uid})`}/>
      <path d="M34 27.5h1.4a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-1.4a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1Z" fill={`url(#s${uid})`}/>
      <path d="M34 27.5h1.4a1 1 0 0 1 1 1v0a1 1 0 0 1 -1 1h-1.4a1 1 0 0 1 -1 -1v0a1 1 0 0 1 1 -1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

