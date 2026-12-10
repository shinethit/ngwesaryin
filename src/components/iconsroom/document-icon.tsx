import { useId, type SVGProps } from "react";

// document — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function DocumentIcon({ size = 32, hue = 245, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-document ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-document{overflow:visible}.ki-document *{transform-box:fill-box;transform-origin:center}.ki-document [transform]{transform-box:view-box;transform-origin:0 0}.ki-document .pg{transform-origin:50% 100%}.ki-document:hover .pg,.ki-document.ki-on .pg{animation:ki-document-pg 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-document:hover .cn,.ki-document.ki-on .cn{animation:ki-document-cn 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-document:hover .sh,.ki-document.ki-on .sh{animation:ki-document-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-document-pg{0%,100%{transform:none}10%{transform:scale(1.04,.95)}30%{transform:translateY(-4px) rotate(-3deg) scale(.98,1.03)}46%{transform:translateY(-3px) rotate(-2deg)}62%{transform:translateY(0) scale(1.03,.97)}74%{transform:rotate(1deg)}86%{transform:none}}@keyframes ki-document-cn{0%,100%{transform:none}10%{transform:matrix(.9,.1,.1,.9,0,0)}32%{transform:matrix(1.6,-.6,-.6,1.6,0,0)}44%{transform:matrix(1.4,-.4,-.4,1.4,0,0)}54%{transform:matrix(1.5,-.5,-.5,1.5,0,0)}66%{transform:matrix(.92,.08,.08,.92,0,0)}78%{transform:matrix(1.05,-.05,-.05,1.05,0,0)}88%{transform:matrix(.99,.01,.01,.99,0,0)}}@keyframes ki-document-shd{0%,100%{transform:none}10%{transform:scaleX(1.06)}30%{transform:scaleX(.88)}62%{transform:scaleX(1.05)}}@media (prefers-reduced-motion:reduce){.ki-document *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="20" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="10.54" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="pg">
      <path d="M16 6h22.5L52 19.5V52a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z" fill={`url(#p${uid})`}/>
      <path d="M16 6h22.5L52 19.5V52a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z" fill={`url(#s${uid})`}/>
      <path d="M16 6h22.5L52 19.5V52a5 5 0 0 1-5 5H16a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M19.5 25h11a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-11a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#b${uid})`}/>
      <path d="M19.5 25h11a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-11a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M19.5 25h11a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-11a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18 36h27M18 42h27M18 48h17" style={{ stroke: "#cfc7b6" }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M38.5 6.5 51.5 19.5" stroke="#000" strokeOpacity=".1" strokeWidth="2"/>
      <path d="M19.95 10.39A3.5 1.2 -10 1 0 13.05 11.61A3.5 1.2 -10 1 0 19.95 10.39Z" fill="#fff" opacity="0.7"/>
      <g className="cn">
      <path d="M37.2 7.4v9a4.5 4.5 0 0 0 4.5 4.5h9z" fill="#000" opacity=".16"/>
      <path d="M38.5 6v9a4.5 4.5 0 0 0 4.5 4.5h9z" fill={`url(#pd${uid})`}/>
      <path d="M38.5 6v9a4.5 4.5 0 0 0 4.5 4.5h9z" fill={`url(#s${uid})`}/>
      <path d="M38.5 6v9a4.5 4.5 0 0 0 4.5 4.5h9z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      </g>
    </svg>
  );
}

