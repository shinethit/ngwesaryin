import { useId, type SVGProps } from "react";

// user — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function UserIcon({ size = 32, hue = 215, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-user ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-user{overflow:visible}.ki-user *{transform-box:fill-box;transform-origin:center}.ki-user [transform]{transform-box:view-box;transform-origin:0 0}.ki-user .hd{transform-origin:50% 100%}.ki-user .bdy{transform-origin:50% 100%}.ki-user:hover .hd,.ki-user.ki-on .hd{animation:ki-user-hd 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-user:hover .bdy,.ki-user.ki-on .bdy{animation:ki-user-bdy 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-user-hd{0%,100%{transform:none}12%{transform:translateY(1.5px)}30%{transform:translateY(-5px) rotate(-10deg)}50%{transform:translateY(-3px) rotate(9deg)}68%{transform:translateY(0) rotate(-4deg)}84%{transform:rotate(1deg)}}@keyframes ki-user-bdy{0%,100%{transform:none}12%{transform:scale(1.04,.94)}30%{transform:scale(.98,1.03)}48%{transform:none}}@media (prefers-reduced-motion:reduce){.ki-user *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <ellipse cx="33.5" cy="60" rx="23" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="59.4" rx="12.4" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="bdy">
      <path d="M10 55.5C10 44 19.8 36.5 32 36.5S54 44 54 55.5a2.5 2.5 0 0 1-2.5 2.5h-39A2.5 2.5 0 0 1 10 55.5z" fill={`url(#b${uid})`}/>
      <path d="M10 55.5C10 44 19.8 36.5 32 36.5S54 44 54 55.5a2.5 2.5 0 0 1-2.5 2.5h-39A2.5 2.5 0 0 1 10 55.5z" fill={`url(#s${uid})`}/>
      <path d="M10 55.5C10 44 19.8 36.5 32 36.5S54 44 54 55.5a2.5 2.5 0 0 1-2.5 2.5h-39A2.5 2.5 0 0 1 10 55.5z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="hd">
      <path d="M20 19a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z" fill={`url(#w${uid})`}/>
      <path d="M20 19a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z" fill={`url(#s${uid})`}/>
      <path d="M20 19a12 12 0 1 0 24 0a12 12 0 1 0 -24 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28.91 11.06A3.8 2 -40 1 0 23.09 15.94A3.8 2 -40 1 0 28.91 11.06Z" fill="#fff" opacity="0.95"/>
      </g>
    </svg>
  );
}

