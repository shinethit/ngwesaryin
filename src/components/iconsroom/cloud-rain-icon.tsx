import { useId, type SVGProps } from "react";

// cloud-rain — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CloudRainIcon({ size = 32, hue = 220, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-cloud-rain ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-cloud-rain{overflow:visible}.ki-cloud-rain *{transform-box:fill-box;transform-origin:center}.ki-cloud-rain [transform]{transform-box:view-box;transform-origin:0 0}.ki-cloud-rain .d1,.ki-cloud-rain .d2,.ki-cloud-rain .d3{opacity:0}.ki-cloud-rain .cl{transform-origin:50% 100%}.ki-cloud-rain:hover .cl,.ki-cloud-rain.ki-on .cl{animation:ki-cloud-rain-cl 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-cloud-rain:hover .d1,.ki-cloud-rain.ki-on .d1{animation:ki-cloud-rain-dr 750ms cubic-bezier(.5,0,.9,.5) 300ms;animation-fill-mode:both}.ki-cloud-rain:hover .d2,.ki-cloud-rain.ki-on .d2{animation:ki-cloud-rain-dr 750ms cubic-bezier(.5,0,.9,.5) 460ms;animation-fill-mode:both}.ki-cloud-rain:hover .d3,.ki-cloud-rain.ki-on .d3{animation:ki-cloud-rain-dr 750ms cubic-bezier(.5,0,.9,.5) 380ms;animation-fill-mode:both}@keyframes ki-cloud-rain-cl{0%,100%{transform:none}12%{transform:scale(1.05,.93)}28%{transform:scale(.97,1.04)}44%{transform:scale(1.02,.98)}60%{transform:none}}@keyframes ki-cloud-rain-dr{0%{opacity:0;transform:translateY(-10px) scale(.5)}20%{opacity:1;transform:translateY(-4px) scale(1)}70%{opacity:1;transform:translateY(4px) scale(.9,1.15)}82%{opacity:.8;transform:translateY(6px) scale(1.5,.45)}100%{opacity:0;transform:translateY(6px) scale(1.8,.3)}}@media (prefers-reduced-motion:reduce){.ki-cloud-rain *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="d1">
      <path d="M21 43.42C21.93 45.9 24.72 48.38 24.72 50.55a3.72 3.72 0 0 1 -7.44 0C17.28 48.38 20.07 45.9 21 43.42Z" fill={`url(#b${uid})`}/>
      <path d="M21 43.42C21.93 45.9 24.72 48.38 24.72 50.55a3.72 3.72 0 0 1 -7.44 0C17.28 48.38 20.07 45.9 21 43.42Z" fill={`url(#s${uid})`}/>
      <path d="M21 43.42C21.93 45.9 24.72 48.38 24.72 50.55a3.72 3.72 0 0 1 -7.44 0C17.28 48.38 20.07 45.9 21 43.42Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="d2">
      <path d="M32 45.42C32.93 47.9 35.72 50.38 35.72 52.55a3.72 3.72 0 0 1 -7.44 0C28.28 50.38 31.07 47.9 32 45.42Z" fill={`url(#b${uid})`}/>
      <path d="M32 45.42C32.93 47.9 35.72 50.38 35.72 52.55a3.72 3.72 0 0 1 -7.44 0C28.28 50.38 31.07 47.9 32 45.42Z" fill={`url(#s${uid})`}/>
      <path d="M32 45.42C32.93 47.9 35.72 50.38 35.72 52.55a3.72 3.72 0 0 1 -7.44 0C28.28 50.38 31.07 47.9 32 45.42Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="d3">
      <path d="M43 43.42C43.93 45.9 46.72 48.38 46.72 50.55a3.72 3.72 0 0 1 -7.44 0C39.28 48.38 42.07 45.9 43 43.42Z" fill={`url(#b${uid})`}/>
      <path d="M43 43.42C43.93 45.9 46.72 48.38 46.72 50.55a3.72 3.72 0 0 1 -7.44 0C39.28 48.38 42.07 45.9 43 43.42Z" fill={`url(#s${uid})`}/>
      <path d="M43 43.42C43.93 45.9 46.72 48.38 46.72 50.55a3.72 3.72 0 0 1 -7.44 0C39.28 48.38 42.07 45.9 43 43.42Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="cl">
      <path d="M19.5 41a11.5 11.5 0 0 1-1.6-22.9A15.5 15.5 0 0 1 47 17.4 12 12 0 0 1 46.5 41z" fill={`url(#w${uid})`}/>
      <path d="M19.5 41a11.5 11.5 0 0 1-1.6-22.9A15.5 15.5 0 0 1 47 17.4 12 12 0 0 1 46.5 41z" fill={`url(#s${uid})`}/>
      <path d="M19.5 41a11.5 11.5 0 0 1-1.6-22.9A15.5 15.5 0 0 1 47 17.4 12 12 0 0 1 46.5 41z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25.76 24.63A4 1.6 -20 1 0 18.24 27.37A4 1.6 -20 1 0 25.76 24.63Z" fill="#fff" opacity="0.9"/>
      </g>
    </svg>
  );
}

