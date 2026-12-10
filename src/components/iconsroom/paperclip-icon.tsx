import { useId, type SVGProps } from "react";

// paperclip — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PaperclipIcon({ size = 32, hue = 305, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-paperclip ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-paperclip{overflow:visible}.ki-paperclip *{transform-box:fill-box;transform-origin:center}.ki-paperclip [transform]{transform-box:view-box;transform-origin:0 0}.ki-paperclip .cp{transform-origin:50% 72%}.ki-paperclip .sp{transform-origin:50% 100%}.ki-paperclip:hover .cp,.ki-paperclip.ki-on .cp{animation:ki-paperclip-cp 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-paperclip:hover .sp,.ki-paperclip.ki-on .sp{animation:ki-paperclip-sp 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-paperclip:hover .sh,.ki-paperclip.ki-on .sh{animation:ki-paperclip-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-paperclip-cp{0%,100%{transform:none}12%{transform:translateY(-6px) scale(.95,1.08)}26%{transform:translateY(1px) scale(1.07,.88)}38%{transform:skewX(-12deg) scaleY(1.04)}50%{transform:skewX(8deg)}62%{transform:skewX(-4.5deg)}74%{transform:skewX(2deg)}86%{transform:skewX(-.8deg)}}@keyframes ki-paperclip-sp{0%,100%{transform:none}12%{transform:translateY(-1px)}26%{transform:scale(1.03,.96)}40%{transform:rotate(-1.6deg)}54%{transform:rotate(1deg)}68%{transform:none}}@keyframes ki-paperclip-shd{0%,100%{transform:none}26%{transform:scaleX(1.06)}}@media (prefers-reduced-motion:reduce){.ki-paperclip *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <linearGradient id={`mx${uid}`} x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stopColor="#6d737d"/>
      <stop offset=".22" stopColor="#eef0f3"/>
      <stop offset=".42" stopColor="#a4aab3"/>
      <stop offset=".66" stopColor="#fafbfc"/>
      <stop offset="1" stopColor="#5e646e"/>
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
      <ellipse cx="33.5" cy="59" rx="20" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="10.54" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="sp">
      <path d="M22.62 18.86L51.4 22.39L47.38 55.14L18.6 51.61Z" fill={`url(#b${uid})`}/>
      <path d="M22.62 18.86L51.4 22.39L47.38 55.14L18.6 51.61Z" fill={`url(#s${uid})`}/>
      <path d="M22.62 18.86L51.4 22.39L47.38 55.14L18.6 51.61Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27.98 26.37A3 1 7 1 0 22.02 25.63A3 1 7 1 0 27.98 26.37Z" fill="#fff" opacity="0.6"/>
      <path d="M14.38 22.55L43.31 20.53L45.62 53.45L16.69 55.47Z" fill={`url(#p${uid})`}/>
      <path d="M14.38 22.55L43.31 20.53L45.62 53.45L16.69 55.47Z" fill={`url(#s${uid})`}/>
      <path d="M14.38 22.55L43.31 20.53L45.62 53.45L16.69 55.47Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M22.58 46.54L38.54 45.42" style={{ stroke: "#cfc7b6" }} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M22.86 50.53L34.83 49.69" style={{ stroke: "#cfc7b6" }} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <g className="cp">
      <path d="M30.4 33.8V16.8a3.5 3.5 0 0 1 7 0v24a5.5 5.5 0 0 1-11 0V12.8a7.5 7.5 0 0 1 15 0v17" stroke="#000" strokeOpacity=".16" strokeWidth="3.6" strokeLinecap="round"/>
      <path d="M29 32V15a3.5 3.5 0 0 1 7 0v24a5.5 5.5 0 0 1-11 0V11a7.5 7.5 0 0 1 15 0v17" stroke={`url(#mx${uid})`} strokeWidth="3.6" strokeLinecap="round"/>
      <path d="M28.2 31.4V14.4a3.5 3.5 0 0 1 7 0v24a5.5 5.5 0 0 1-11 0V10.4a7.5 7.5 0 0 1 15 0v17" stroke="#fff" strokeOpacity=".85" strokeWidth=".9" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

