import { useId, type SVGProps } from "react";

// video-camera — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function VideoCameraIcon({ size = 32, hue = 230, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-video-camera ${className}`}
      style={{ "--h": hue, "--h2": 25, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-video-camera{overflow:visible}.ki-video-camera *{transform-box:fill-box;transform-origin:center}.ki-video-camera [transform]{transform-box:view-box;transform-origin:0 0}.ki-video-camera .cm{transform-origin:50% 100%}.ki-video-camera .r1{transform-box:view-box;transform-origin:17px 14px}.ki-video-camera .r2{transform-box:view-box;transform-origin:34px 15px}.ki-video-camera .lt{opacity:0}.ki-video-camera:hover .cm,.ki-video-camera.ki-on .cm{animation:ki-video-camera-cm 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-video-camera:hover .r1,.ki-video-camera.ki-on .r1{animation:ki-video-camera-r1 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-video-camera:hover .r2,.ki-video-camera.ki-on .r2{animation:ki-video-camera-r2 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-video-camera:hover .lt,.ki-video-camera.ki-on .lt{animation:ki-video-camera-lt 1400ms linear;animation-fill-mode:both}.ki-video-camera:hover .sh,.ki-video-camera.ki-on .sh{animation:ki-video-camera-shd 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-video-camera-cm{0%,100%{transform:none}10%{transform:scale(1.04,.94)}20%{transform:translateY(-2px) scale(.98,1.03)}28%{transform:none}34%{transform:translateX(.5px)}40%{transform:translateX(-.5px)}46%{transform:translateX(.5px)}52%{transform:translateX(-.4px)}58%{transform:translateX(.3px)}64%{transform:none}86%{transform:scale(1.02,.98)}}@keyframes ki-video-camera-r1{0%{transform:none}12%{transform:rotate(-30deg)}88%,100%{transform:rotate(480deg)}}@keyframes ki-video-camera-r2{0%{transform:none}12%{transform:rotate(-30deg)}88%,100%{transform:rotate(600deg)}}@keyframes ki-video-camera-lt{0%,20%{opacity:0}24%{opacity:1}40%{opacity:.2}50%{opacity:1}66%{opacity:.2}76%,88%{opacity:1}100%{opacity:0}}@keyframes ki-video-camera-shd{0%,100%{transform:none}10%{transform:scaleX(1.05)}20%{transform:scaleX(.92)}86%{transform:scaleX(1.03)}}@media (prefers-reduced-motion:reduce){.ki-video-camera *{animation:none!important}}`}</style>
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
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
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
      <ellipse cx="31.5" cy="58" rx="24" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="30.8" cy="57.4" rx="13.02" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="cm">
      <path d="M9 14a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#mr${uid})`}/>
      <path d="M9 14a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#s${uid})`}/>
      <path d="M9 14a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10.4 14a6.6 6.6 0 1 0 13.2 0a6.6 6.6 0 1 0 -13.2 0Z" fill={`url(#q${uid})`}/>
      <path d="M10.4 14a6.6 6.6 0 1 0 13.2 0a6.6 6.6 0 1 0 -13.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M10.4 14a6.6 6.6 0 1 0 13.2 0a6.6 6.6 0 1 0 -13.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="r1">
      <path d="M15 9.8a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#k${uid})`}/>
      <path d="M18.64 16.1a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#k${uid})`}/>
      <path d="M11.36 16.1a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#k${uid})`}/>
      </g>
      <path d="M15.4 14a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z" fill={`url(#mr${uid})`}/>
      <path d="M15.4 14a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M15.4 14a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27.5 15a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" fill={`url(#mr${uid})`}/>
      <path d="M27.5 15a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" fill={`url(#s${uid})`}/>
      <path d="M27.5 15a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28.7 15a5.3 5.3 0 1 0 10.6 0a5.3 5.3 0 1 0 -10.6 0Z" fill={`url(#q${uid})`}/>
      <path d="M28.7 15a5.3 5.3 0 1 0 10.6 0a5.3 5.3 0 1 0 -10.6 0Z" fill={`url(#s${uid})`}/>
      <path d="M28.7 15a5.3 5.3 0 1 0 10.6 0a5.3 5.3 0 1 0 -10.6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="r2">
      <path d="M32.4 11.7a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z" fill={`url(#k${uid})`}/>
      <path d="M35.26 16.65a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z" fill={`url(#k${uid})`}/>
      <path d="M29.54 16.65a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z" fill={`url(#k${uid})`}/>
      </g>
      <path d="M32.7 15a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z" fill={`url(#mr${uid})`}/>
      <path d="M32.7 15a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z" fill={`url(#s${uid})`}/>
      <path d="M32.7 15a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15.03 8.71A2 1.1 -40 1 0 11.97 11.29A2 1.1 -40 1 0 15.03 8.71Z" fill="#fff" opacity="0.9"/>
      <path d="M32.73 10.47A1.6 0.9 -40 1 0 30.27 12.53A1.6 0.9 -40 1 0 32.73 10.47Z" fill="#fff" opacity="0.9"/>
      <path d="M21.5 46h7a2.5 2.5 0 0 1 2.5 2.5v2a2.5 2.5 0 0 1 -2.5 2.5h-7a2.5 2.5 0 0 1 -2.5 -2.5v-2a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#q${uid})`}/>
      <path d="M21.5 46h7a2.5 2.5 0 0 1 2.5 2.5v2a2.5 2.5 0 0 1 -2.5 2.5h-7a2.5 2.5 0 0 1 -2.5 -2.5v-2a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M21.5 46h7a2.5 2.5 0 0 1 2.5 2.5v2a2.5 2.5 0 0 1 -2.5 2.5h-7a2.5 2.5 0 0 1 -2.5 -2.5v-2a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M43 28 55.6 22.2c1.2-.6 2.4.3 2.4 1.6v24.4c0 1.3-1.2 2.2-2.4 1.6L43 44z" fill={`url(#q${uid})`}/>
      <path d="M43 28 55.6 22.2c1.2-.6 2.4.3 2.4 1.6v24.4c0 1.3-1.2 2.2-2.4 1.6L43 44z" fill={`url(#s${uid})`}/>
      <path d="M43 28 55.6 22.2c1.2-.6 2.4.3 2.4 1.6v24.4c0 1.3-1.2 2.2-2.4 1.6L43 44z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M6 27h1a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1 -2.5 2.5h-1a2.5 2.5 0 0 1 -2.5 -2.5v-6a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#q${uid})`}/>
      <path d="M6 27h1a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1 -2.5 2.5h-1a2.5 2.5 0 0 1 -2.5 -2.5v-6a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M6 27h1a2.5 2.5 0 0 1 2.5 2.5v6a2.5 2.5 0 0 1 -2.5 2.5h-1a2.5 2.5 0 0 1 -2.5 -2.5v-6a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14 21h22a8 8 0 0 1 8 8v11a8 8 0 0 1 -8 8h-22a8 8 0 0 1 -8 -8v-11a8 8 0 0 1 8 -8Z" fill={`url(#b${uid})`}/>
      <path d="M14 21h22a8 8 0 0 1 8 8v11a8 8 0 0 1 -8 8h-22a8 8 0 0 1 -8 -8v-11a8 8 0 0 1 8 -8Z" fill={`url(#s${uid})`}/>
      <path d="M14 21h22a8 8 0 0 1 8 8v11a8 8 0 0 1 -8 8h-22a8 8 0 0 1 -8 -8v-11a8 8 0 0 1 8 -8Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M43.25 26.5h0a2.75 2.75 0 0 1 2.75 2.75v13.5a2.75 2.75 0 0 1 -2.75 2.75h0a2.75 2.75 0 0 1 -2.75 -2.75v-13.5a2.75 2.75 0 0 1 2.75 -2.75Z" fill={`url(#m${uid})`}/>
      <path d="M43.25 26.5h0a2.75 2.75 0 0 1 2.75 2.75v13.5a2.75 2.75 0 0 1 -2.75 2.75h0a2.75 2.75 0 0 1 -2.75 -2.75v-13.5a2.75 2.75 0 0 1 2.75 -2.75Z" fill={`url(#s${uid})`}/>
      <path d="M43.25 26.5h0a2.75 2.75 0 0 1 2.75 2.75v13.5a2.75 2.75 0 0 1 -2.75 2.75h0a2.75 2.75 0 0 1 -2.75 -2.75v-13.5a2.75 2.75 0 0 1 2.75 -2.75Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M11 42h29" stroke="#000" strokeOpacity=".12" strokeWidth="1.2" strokeLinecap="round"/>
      <path d="M9.6 28a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0Z" fill={`url(#c${uid})`}/>
      <path d="M9.6 28a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0Z" fill={`url(#s${uid})`}/>
      <path d="M9.6 28a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="lt">
      <path d="M8.6 28a3.4 3.4 0 1 0 6.8 0a3.4 3.4 0 1 0 -6.8 0Z" style={{ fill: "oklch(.72 .22 25)" }}/>
      <path d="M10.3 27.2a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z" fill="#fff"/>
      </g>
      <path d="M17 24.5A4 1.2 0 1 0 9 24.5A4 1.2 0 1 0 17 24.5Z" fill="#fff" opacity="0.7"/>
      <path d="M52.91 26.59A1 2.5 -24 1 0 51.09 27.41A1 2.5 -24 1 0 52.91 26.59Z" fill="#fff" opacity="0.4"/>
      </g>
    </svg>
  );
}

