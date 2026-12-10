import { useId, type SVGProps } from "react";

// video-call — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function VideoCallIcon({ size = 32, hue = 201, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-video-call ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-video-call{overflow:visible}.ki-video-call *{transform-box:fill-box;transform-origin:center}.ki-video-call [transform]{transform-box:view-box;transform-origin:0 0}.ki-video-call:hover .lens,.ki-video-call.ki-on .lens{animation:ki-video-call-lens 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-video-call:hover .body,.ki-video-call.ki-on .body{animation:ki-video-call-body 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-video-call-lens{0%,100%{transform:none}12%{transform:translate(-0.48px,0px)}38%{transform:translate(3px,0px)}58%{transform:translate(2.52px,0px)}78%{transform:translate(-0.27px,0px)}}@keyframes ki-video-call-body{0%,100%{transform:none}12%{transform:scale(0.92,0.92)}34%{transform:scale(1.07,1.07)}52%{transform:scale(0.96,0.96)}72%{transform:scale(1.03,1.03)}}@media (prefers-reduced-motion:reduce){.ki-video-call *{animation:none!important}}`}</style>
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
      <g className="body">
      <path d="M12 13h26a7 7 0 0 1 7 7v23a7 7 0 0 1 -7 7h-26a7 7 0 0 1 -7 -7v-23a7 7 0 0 1 7 -7Z" fill={`url(#b${uid})`}/>
      <path d="M12 13h26a7 7 0 0 1 7 7v23a7 7 0 0 1 -7 7h-26a7 7 0 0 1 -7 -7v-23a7 7 0 0 1 7 -7Z" fill={`url(#s${uid})`}/>
      <path d="M12 13h26a7 7 0 0 1 7 7v23a7 7 0 0 1 -7 7h-26a7 7 0 0 1 -7 -7v-23a7 7 0 0 1 7 -7Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20.4 26a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z" fill={`url(#w${uid})`}/>
      <path d="M20.4 26a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M20.4 26a4.6 4.6 0 1 0 9.2 0a4.6 4.6 0 1 0 -9.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17.41 38.42q0-7.13 7.589999999999999-7.13t7.589999999999999 7.13q-7.589999999999999 2.3-15.179999999999998 0Z" fill={`url(#w${uid})`}/>
      <path d="M17.41 38.42q0-7.13 7.589999999999999-7.13t7.589999999999999 7.13q-7.589999999999999 2.3-15.179999999999998 0Z" fill={`url(#s${uid})`}/>
      <path d="M17.41 38.42q0-7.13 7.589999999999999-7.13t7.589999999999999 7.13q-7.589999999999999 2.3-15.179999999999998 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="lens">
      <path d="M44 25l11-8q3-2 3 2v27q0 3-3 1l-11-8Z" fill={`url(#d${uid})`}/>
      <path d="M44 25l11-8q3-2 3 2v27q0 3-3 1l-11-8Z" fill={`url(#s${uid})`}/>
      <path d="M44 25l11-8q3-2 3 2v27q0 3-3 1l-11-8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

