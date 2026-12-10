import { useId, type SVGProps } from "react";

// lock — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function LockIcon({ size = 32, hue = 72, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-lock ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-lock{overflow:visible}.ki-lock *{transform-box:fill-box;transform-origin:center}.ki-lock [transform]{transform-box:view-box;transform-origin:0 0}.ki-lock .sk{transform-origin:100% 100%}.ki-lock .bd{transform-origin:50% 100%}.ki-lock .kh{transform-origin:50% 30%}.ki-lock:hover .sk,.ki-lock.ki-on .sk{animation:ki-lock-open 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-lock:hover .bd,.ki-lock.ki-on .bd{animation:ki-lock-body 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-lock:hover .kh,.ki-lock.ki-on .kh{animation:ki-lock-key 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-lock-open{0%,100%{transform:none}14%{transform:translateY(1px)}32%{transform:translateY(-8px)}44%,72%{transform:translateY(-8px) rotate(-22deg)}86%{transform:translateY(0) rotate(2deg)}}@keyframes ki-lock-body{0%,100%{transform:none}14%{transform:scale(1.03,.95)}32%{transform:scale(.98,1.03)}44%{transform:none}86%{transform:scale(1.03,.96)}}@keyframes ki-lock-key{0%,100%{transform:none}8%,80%{transform:rotate(0)}24%,72%{transform:rotate(90deg)}}@media (prefers-reduced-motion:reduce){.ki-lock *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <g className="sk">
      <path d="M21 31V21a11 11 0 0 1 22 0v10" stroke={`url(#mx${uid})`} strokeWidth="6.5" strokeLinecap="round"/>
      <path d="M19.6 22a12.4 12.4 0 0 1 9-11.4" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" opacity=".9"/>
      </g>
      <g className="bd">
      <path d="M20 28h24a9 9 0 0 1 9 9v11a9 9 0 0 1 -9 9h-24a9 9 0 0 1 -9 -9v-11a9 9 0 0 1 9 -9Z" fill={`url(#b${uid})`}/>
      <path d="M20 28h24a9 9 0 0 1 9 9v11a9 9 0 0 1 -9 9h-24a9 9 0 0 1 -9 -9v-11a9 9 0 0 1 9 -9Z" fill={`url(#s${uid})`}/>
      <path d="M20 28h24a9 9 0 0 1 9 9v11a9 9 0 0 1 -9 9h-24a9 9 0 0 1 -9 -9v-11a9 9 0 0 1 9 -9Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23.95 32.3A5 1.6 -8 1 0 14.05 33.7A5 1.6 -8 1 0 23.95 32.3Z" fill="#fff" opacity="0.7"/>
      <g className="kh">
      <path d="M32 37.5a4.3 4.3 0 0 0-2.2 8V50a2.2 2.2 0 0 0 4.4 0v-4.5a4.3 4.3 0 0 0-2.2-8z" style={{ fill: "oklch(.38 .1 var(--h))" }}/>
      </g>
      </g>
    </svg>
  );
}

