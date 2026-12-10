import { useId, type SVGProps } from "react";

// notebook — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function NotebookIcon({ size = 32, hue = 275, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-notebook ${className}`}
      style={{ "--h": hue, "--h2": 15, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-notebook{overflow:visible}.ki-notebook *{transform-box:fill-box;transform-origin:center}.ki-notebook [transform]{transform-box:view-box;transform-origin:0 0}.ki-notebook .cv{transform-origin:0 50%}.ki-notebook .ci{transform-origin:100% 50%;transform:scaleX(0)}.ki-notebook .nb{transform-origin:50% 100%}.ki-notebook .rb{transform-origin:50% 0}.ki-notebook:hover .nb,.ki-notebook.ki-on .nb{animation:ki-notebook-nb 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-notebook:hover .cv,.ki-notebook.ki-on .cv{animation:ki-notebook-cv 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-notebook:hover .ci,.ki-notebook.ki-on .ci{animation:ki-notebook-ci 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-notebook:hover .rb,.ki-notebook.ki-on .rb{animation:ki-notebook-rb 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-notebook:hover .sh,.ki-notebook.ki-on .sh{animation:ki-notebook-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-notebook-nb{0%,100%{transform:none}10%{transform:scale(1.03,.95)}26%{transform:translateY(-2px) scale(.99,1.02)}40%{transform:none}84%{transform:scale(1.03,.96)}92%{transform:none}}@keyframes ki-notebook-cv{0%,100%{transform:none}10%{transform:scaleX(1.02)}30%,70%{transform:scaleX(0)}82%{transform:scaleX(1.04)}90%{transform:scaleX(.99)}}@keyframes ki-notebook-ci{0%,30%{transform:scaleX(0)}42%{transform:scaleX(1.08)}52%{transform:scaleX(.95)}60%{transform:scaleX(1)}70%,100%{transform:scaleX(0)}}@keyframes ki-notebook-rb{0%,100%{transform:none}32%{transform:rotate(14deg)}46%{transform:rotate(-9deg)}60%{transform:rotate(5deg)}72%{transform:rotate(-2deg)}}@keyframes ki-notebook-shd{0%,100%{transform:none}10%{transform:scaleX(1.05)}42%{transform:translateX(-3px) scaleX(1.12)}60%{transform:translateX(-3px) scaleX(1.1)}84%{transform:scaleX(1.05)}}@media (prefers-reduced-motion:reduce){.ki-notebook *{animation:none!important}}`}</style>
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
      <radialGradient id={`c${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.98 0.0595 var(--h2))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.87 0.136 var(--h2))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.68 0.17 var(--h2))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.6 0.1615 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.68 0.14450000000000002 var(--h2))" }}/>
      </radialGradient>
      <radialGradient id={`w${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fff" }}/>
      <stop offset="0.4" style={{ stopColor: "oklch(.97 .008 var(--h))" }}/>
      <stop offset="0.78" style={{ stopColor: "oklch(.82 .025 var(--h))" }}/>
      <stop offset="0.92" style={{ stopColor: "oklch(.76 .03 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.84 .025 var(--h))" }}/>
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
      <ellipse cx="34.5" cy="59" rx="22" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="33.8" cy="58.4" rx="11.78" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="nb">
      <g className="rb">
      <path d="M40 52h4.4v7.5l-2.2-1.8-2.2 1.8z" fill={`url(#c${uid})`}/>
      <path d="M40 52h4.4v7.5l-2.2-1.8-2.2 1.8z" fill={`url(#s${uid})`}/>
      <path d="M40 52h4.4v7.5l-2.2-1.8-2.2 1.8z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M22 10h28a4 4 0 0 1 4 4v39a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-39a4 4 0 0 1 4 -4Z" fill={`url(#pd${uid})`}/>
      <path d="M22 10h28a4 4 0 0 1 4 4v39a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-39a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M22 10h28a4 4 0 0 1 4 4v39a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-39a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20 8h28a4 4 0 0 1 4 4v39a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-39a4 4 0 0 1 4 -4Z" fill={`url(#p${uid})`}/>
      <path d="M20 8h28a4 4 0 0 1 4 4v39a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-39a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M20 8h28a4 4 0 0 1 4 4v39a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-39a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25 18h23M25 24h23M25 30h23M25 36h23M25 42h23M25 48h23" style={{ stroke: "oklch(.8 .05 230)" }} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M23.5 10v43" style={{ stroke: "oklch(.75 .12 20)" }} strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
      <g className="cv">
      <path d="M20 8h28a4 4 0 0 1 4 4v39a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-39a4 4 0 0 1 4 -4Z" fill={`url(#b${uid})`}/>
      <path d="M20 8h28a4 4 0 0 1 4 4v39a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-39a4 4 0 0 1 4 -4Z" fill={`url(#s${uid})`}/>
      <path d="M20 8h28a4 4 0 0 1 4 4v39a4 4 0 0 1 -4 4h-28a4 4 0 0 1 -4 -4v-39a4 4 0 0 1 4 -4Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M27.5 15h14a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1 -2.5 2.5h-14a2.5 2.5 0 0 1 -2.5 -2.5v-5a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#w${uid})`}/>
      <path d="M27.5 15h14a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1 -2.5 2.5h-14a2.5 2.5 0 0 1 -2.5 -2.5v-5a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M27.5 15h14a2.5 2.5 0 0 1 2.5 2.5v5a2.5 2.5 0 0 1 -2.5 2.5h-14a2.5 2.5 0 0 1 -2.5 -2.5v-5a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28 19h12M28 22h8" style={{ stroke: "oklch(.7 .06 var(--h))" }} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M45 8h3.2v47H45z" fill={`url(#d${uid})`}/>
      <path d="M25.1 30A1.1 6 0 1 0 22.9 30A1.1 6 0 1 0 25.1 30Z" fill="#fff" opacity="0.45"/>
      <path d="M35 11A5 0.9 0 1 0 25 11A5 0.9 0 1 0 35 11Z" fill="#fff" opacity="0.55"/>
      </g>
      <g className="ci">
      <path d="M16 8 6.2 11.6a2 2 0 0 0-1.3 1.9v35.9a2 2 0 0 0 1.3 1.9L16 55z" fill={`url(#d${uid})`}/>
      <path d="M16 8 6.2 11.6a2 2 0 0 0-1.3 1.9v35.9a2 2 0 0 0 1.3 1.9L16 55z" fill={`url(#s${uid})`}/>
      <path d="M16 8 6.2 11.6a2 2 0 0 0-1.3 1.9v35.9a2 2 0 0 0 1.3 1.9L16 55z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M18.75 13a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0Z" fill="#26272c"/>
      <path d="M20 13c-4.6 0-7.2-.7-7.2-2.3s2.6-2.4 7.2-2.4" stroke={`url(#mx${uid})`} strokeWidth="2.1" strokeLinecap="round"/>
      <path d="M18.75 19.5a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0Z" fill="#26272c"/>
      <path d="M20 19.5c-4.6 0-7.2-.7-7.2-2.3s2.6-2.4 7.2-2.4" stroke={`url(#mx${uid})`} strokeWidth="2.1" strokeLinecap="round"/>
      <path d="M18.75 26a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0Z" fill="#26272c"/>
      <path d="M20 26c-4.6 0-7.2-.7-7.2-2.3s2.6-2.4 7.2-2.4" stroke={`url(#mx${uid})`} strokeWidth="2.1" strokeLinecap="round"/>
      <path d="M18.75 32.5a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0Z" fill="#26272c"/>
      <path d="M20 32.5c-4.6 0-7.2-.7-7.2-2.3s2.6-2.4 7.2-2.4" stroke={`url(#mx${uid})`} strokeWidth="2.1" strokeLinecap="round"/>
      <path d="M18.75 39a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0Z" fill="#26272c"/>
      <path d="M20 39c-4.6 0-7.2-.7-7.2-2.3s2.6-2.4 7.2-2.4" stroke={`url(#mx${uid})`} strokeWidth="2.1" strokeLinecap="round"/>
      <path d="M18.75 45.5a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0Z" fill="#26272c"/>
      <path d="M20 45.5c-4.6 0-7.2-.7-7.2-2.3s2.6-2.4 7.2-2.4" stroke={`url(#mx${uid})`} strokeWidth="2.1" strokeLinecap="round"/>
      <path d="M18.75 52a1.25 1.25 0 1 0 2.5 0a1.25 1.25 0 1 0 -2.5 0Z" fill="#26272c"/>
      <path d="M20 52c-4.6 0-7.2-.7-7.2-2.3s2.6-2.4 7.2-2.4" stroke={`url(#mx${uid})`} strokeWidth="2.1" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

