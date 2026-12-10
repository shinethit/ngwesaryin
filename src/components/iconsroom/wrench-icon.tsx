import { useId, type SVGProps } from "react";

// wrench — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function WrenchIcon({ size = 32, hue = 222, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-wrench ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-wrench{overflow:visible}.ki-wrench *{transform-box:fill-box;transform-origin:center}.ki-wrench [transform]{transform-box:view-box;transform-origin:0 0}.ki-wrench .tool{transform-box:view-box;transform-origin:45px 18px}.ki-wrench:hover .tool,.ki-wrench.ki-on .tool{animation:ki-wrench-tool 1100ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-wrench-tool{0%,100%{transform:none}12%{transform:rotate(3deg)}36%{transform:rotate(-20deg)}54%{transform:rotate(-13.6deg)}74%{transform:rotate(2.4deg)}88%{transform:rotate(-0.8deg)}}@media (prefers-reduced-motion:reduce){.ki-wrench *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`q${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#5b5d66" }}/>
      <stop offset="0.4" style={{ stopColor: "#34363d" }}/>
      <stop offset="0.8" style={{ stopColor: "#1d1e23" }}/>
      <stop offset="1" style={{ stopColor: "#2c2d33" }}/>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="tool">
      <path d="M54 8c-9-4-19 0-20 10l1 6-23 19c-8 7 2 17 9 10l21-24c11 2 19-8 15-18l-8 9-7-2-1-6Z" fill={`url(#m${uid})`}/>
      <path d="M54 8c-9-4-19 0-20 10l1 6-23 19c-8 7 2 17 9 10l21-24c11 2 19-8 15-18l-8 9-7-2-1-6Z" fill={`url(#s${uid})`}/>
      <path d="M54 8c-9-4-19 0-20 10l1 6-23 19c-8 7 2 17 9 10l21-24c11 2 19-8 15-18l-8 9-7-2-1-6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#q${uid})`}/>
      <path d="M14 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#s${uid})`}/>
      <path d="M14 48a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
    </svg>
  );
}

