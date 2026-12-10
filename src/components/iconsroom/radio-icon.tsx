import { useId, type SVGProps } from "react";

// radio — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function RadioIcon({ size = 32, hue = 25, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-radio ${className}`}
      style={{ "--h": hue, "--h2": 48, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-radio{overflow:visible}.ki-radio *{transform-box:fill-box;transform-origin:center}.ki-radio [transform]{transform-box:view-box;transform-origin:0 0}.ki-radio .bd{transform-origin:50% 100%}.ki-radio .an{transform-origin:0% 100%}.ki-radio:hover .kn,.ki-radio.ki-on .kn{animation:ki-radio-kn 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-radio:hover .nd,.ki-radio.ki-on .nd{animation:ki-radio-nd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-radio:hover .bd,.ki-radio.ki-on .bd{animation:ki-radio-bd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-radio:hover .gr,.ki-radio.ki-on .gr{animation:ki-radio-gr 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-radio:hover .an,.ki-radio.ki-on .an{animation:ki-radio-an 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-radio:hover .sh,.ki-radio.ki-on .sh{animation:ki-radio-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-radio-kn{0%{transform:none}10%{transform:rotate(-30deg)}44%{transform:rotate(385deg)}54%{transform:rotate(352deg)}64%{transform:rotate(362deg)}74%,100%{transform:rotate(360deg)}}@keyframes ki-radio-nd{0%,100%{transform:none}10%{transform:translateX(1px)}30%{transform:translateX(-4.5px)}44%{transform:translateX(5px)}54%{transform:translateX(-1.2px)}64%{transform:translateX(.5px)}74%{transform:none}}@keyframes ki-radio-bd{0%,100%{transform:none}10%{transform:scale(1.02,.97)}20%{transform:none}56%{transform:scale(1.05,.94)}66%{transform:translateY(-1.5px) scale(.98,1.03)}76%{transform:scale(1.03,.97)}86%{transform:none}}@keyframes ki-radio-gr{0%,50%,100%{transform:none}56%{transform:scale(1.05)}64%{transform:scale(.98)}76%{transform:scale(1.04)}84%{transform:none}}@keyframes ki-radio-an{0%,100%{transform:none}10%{transform:rotate(4deg)}20%,54%{transform:rotate(0)}64%{transform:rotate(-12deg)}74%{transform:rotate(8deg)}84%{transform:rotate(-3deg)}93%{transform:rotate(1deg)}}@keyframes ki-radio-shd{0%,100%{transform:none}56%{transform:scaleX(1.05)}66%{transform:scaleX(.95)}76%{transform:scaleX(1.03)}}@media (prefers-reduced-motion:reduce){.ki-radio *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <ellipse cx="33.5" cy="59" rx="26" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="14.26" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <path d="M17 19v-3.5a5.5 5.5 0 0 1 5.5-5.5h19a5.5 5.5 0 0 1 5.5 5.5V19" stroke={`url(#mx${uid})`} strokeWidth="3.4" strokeLinecap="round"/>
      <g className="bd">
      <g className="an">
      <path d="M49 19 56.5 5.5" stroke={`url(#mx${uid})`} strokeWidth="2" strokeLinecap="round"/>
      <path d="M54.6 5.2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M54.6 5.2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#s${uid})`}/>
      <path d="M54.6 5.2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M13 52h4a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" fill={`url(#q${uid})`}/>
      <path d="M13 52h4a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M13 52h4a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M47 52h4a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" fill={`url(#q${uid})`}/>
      <path d="M47 52h4a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M47 52h4a2 2 0 0 1 2 2v1a2 2 0 0 1 -2 2h-4a2 2 0 0 1 -2 -2v-1a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15 18h34a9 9 0 0 1 9 9v19a9 9 0 0 1 -9 9h-34a9 9 0 0 1 -9 -9v-19a9 9 0 0 1 9 -9Z" fill={`url(#b${uid})`}/>
      <path d="M15 18h34a9 9 0 0 1 9 9v19a9 9 0 0 1 -9 9h-34a9 9 0 0 1 -9 -9v-19a9 9 0 0 1 9 -9Z" fill={`url(#s${uid})`}/>
      <path d="M15 18h34a9 9 0 0 1 9 9v19a9 9 0 0 1 -9 9h-34a9 9 0 0 1 -9 -9v-19a9 9 0 0 1 9 -9Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17 22.5A5 1.4 0 1 0 7 22.5A5 1.4 0 1 0 17 22.5Z" fill="#fff" opacity="0.75"/>
      <path d="M10.7 34A1.2 5 0 1 0 8.3 34A1.2 5 0 1 0 10.7 34Z" fill="#fff" opacity="0.45"/>
      <g className="gr">
      <path d="M17 24h12a6 6 0 0 1 6 6v13a6 6 0 0 1 -6 6h-12a6 6 0 0 1 -6 -6v-13a6 6 0 0 1 6 -6Z" fill={`url(#q${uid})`}/>
      <path d="M17 24h12a6 6 0 0 1 6 6v13a6 6 0 0 1 -6 6h-12a6 6 0 0 1 -6 -6v-13a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M17 24h12a6 6 0 0 1 6 6v13a6 6 0 0 1 -6 6h-12a6 6 0 0 1 -6 -6v-13a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g fill="#fff" opacity=".2">
      <path d="M14.05 28a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M18.05 28a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M22.05 28a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M26.05 28a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M30.05 28a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M14.05 32.2a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M18.05 32.2a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M22.05 32.2a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M26.05 32.2a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M30.05 32.2a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M14.05 36.4a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M18.05 36.4a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M22.05 36.4a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M26.05 36.4a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M30.05 36.4a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M14.05 40.6a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M18.05 40.6a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M22.05 40.6a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M26.05 40.6a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M30.05 40.6a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M14.05 44.8a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M18.05 44.8a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M22.05 44.8a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M26.05 44.8a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      <path d="M30.05 44.8a0.95 0.95 0 1 0 1.9 0a0.95 0.95 0 1 0 -1.9 0Z"/>
      </g>
      </g>
      <path d="M41.5 24h9a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h-9a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" fill={`url(#p${uid})`}/>
      <path d="M41.5 24h9a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h-9a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M41.5 24h9a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h-9a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M41 31.5v-2M44 31.5v-1M47 31.5v-2M50 31.5v-1" stroke="#7a6f60" strokeWidth=".8" strokeLinecap="round"/>
      <g className="nd">
      <path d="M45.5 25.6v6.8" style={{ stroke: "oklch(.58 .22 25)" }} strokeWidth="1.5" strokeLinecap="round"/>
      </g>
      <g className="kn">
      <path d="M40.5 43.5a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" fill={`url(#mr${uid})`}/>
      <path d="M40.5 43.5a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" fill={`url(#s${uid})`}/>
      <path d="M40.5 43.5a5.5 5.5 0 1 0 11 0a5.5 5.5 0 1 0 -11 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M46 43.5v-4" stroke="#3a3d44" strokeWidth="1.5" strokeLinecap="round"/>
      </g>
      </g>
    </svg>
  );
}

