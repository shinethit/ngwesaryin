import { useId, type SVGProps } from "react";

// send — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function SendIcon({ size = 32, hue = 245, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-send ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-send{overflow:visible}.ki-send *{transform-box:fill-box;transform-origin:center}.ki-send [transform]{transform-box:view-box;transform-origin:0 0}.ki-send:hover .pl,.ki-send.ki-on .pl{animation:ki-send-fly 1150ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-send:hover .sh,.ki-send.ki-on .sh{animation:ki-send-shd 1150ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-send-fly{0%,100%{transform:none;opacity:1}12%{transform:translate(-4px,4px) rotate(-8deg) scale(.96)}38%{transform:translate(30px,-30px) rotate(4deg) scale(.55);opacity:0}39%{transform:translate(-30px,30px) scale(.55);opacity:0}66%{transform:translate(3px,-3px) rotate(3deg) scale(1.04);opacity:1}80%{transform:translate(-1px,1px) rotate(-1deg)}}@keyframes ki-send-shd{0%,100%{transform:none;opacity:1}12%{transform:scaleX(1.06)}38%,39%{transform:scaleX(.3);opacity:0}66%{transform:scaleX(1.05);opacity:1}}@media (prefers-reduced-motion:reduce){.ki-send *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <linearGradient id={`pd${uid}`} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#e9e2d3"/>
      <stop offset="1" stopColor="#c9bfab"/>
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
      <ellipse cx="31.5" cy="59" rx="19" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="30.8" cy="58.4" rx="9.92" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="pl">
      <path d="M56.5 7.5 6.5 29.5c-1.7.8-1.6 3.2.1 3.8l19.8 6.4z" fill={`url(#p${uid})`}/>
      <path d="M56.5 7.5 6.5 29.5c-1.7.8-1.6 3.2.1 3.8l19.8 6.4z" fill={`url(#s${uid})`}/>
      <path d="M56.5 7.5 6.5 29.5c-1.7.8-1.6 3.2.1 3.8l19.8 6.4z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M56.5 7.5 26.4 39.7l11.9 15.6c1.1 1.5 3.4 1.1 4-.6z" fill={`url(#p${uid})`}/>
      <path d="M56.5 7.5 26.4 39.7l11.9 15.6c1.1 1.5 3.4 1.1 4-.6z" fill={`url(#s${uid})`}/>
      <path d="M56.5 7.5 26.4 39.7l11.9 15.6c1.1 1.5 3.4 1.1 4-.6z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M56.5 7.5 26.4 39.7l11.9 15.6c1.1 1.5 3.4 1.1 4-.6z" fill={`url(#pd${uid})`} opacity=".55"/>
      <path d="M26.4 39.7l3 13.8 6.3-6.7z" fill={`url(#pd${uid})`}/>
      <path d="M56.5 7.5 26.4 39.7" style={{ stroke: "oklch(.62 .16 var(--h))" }} strokeWidth="1.4" strokeLinecap="round"/>
      <path d="M27.48 23.56A6 1.6 -24 1 0 16.52 28.44A6 1.6 -24 1 0 27.48 23.56Z" fill="#fff" opacity="0.6"/>
      </g>
    </svg>
  );
}

