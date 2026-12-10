import { useId, type SVGProps } from "react";

// printer — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PrinterIcon({ size = 32, hue = 200, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-printer ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-printer{overflow:visible}.ki-printer *{transform-box:fill-box;transform-origin:center}.ki-printer [transform]{transform-box:view-box;transform-origin:0 0}.ki-printer .bd{transform-origin:50% 100%}.ki-printer .bt{transform-origin:50% 50%}.ki-printer:hover .bd,.ki-printer.ki-on .bd{animation:ki-printer-bd 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-printer:hover .bt,.ki-printer.ki-on .bt{animation:ki-printer-bt 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-printer:hover .pi,.ki-printer.ki-on .pi{animation:ki-printer-pi 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-printer:hover .po,.ki-printer.ki-on .po{animation:ki-printer-po 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-printer:hover .sh,.ki-printer.ki-on .sh{animation:ki-printer-shd 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-printer-bd{0%,100%{transform:none}8%{transform:scale(1.03,.95)}16%{transform:none}22%{transform:translateX(-.7px)}26%{transform:translateX(.7px)}30%{transform:translateX(-.7px)}34%{transform:translateX(.7px)}38%{transform:translateX(-.6px)}42%{transform:translateX(.6px)}46%{transform:translateX(-.5px)}50%{transform:translateX(.5px)}54%{transform:translateX(-.4px)}58%{transform:none}68%{transform:scale(1.02,.97)}78%{transform:none}}@keyframes ki-printer-bt{0%,16%,100%{transform:none}8%{transform:scale(1.15,.6)}}@keyframes ki-printer-pi{0%,100%{transform:none}10%{transform:translateY(-1.5px)}30%{transform:translateY(3px)}46%{transform:translateY(5px)}62%{transform:translateY(6px)}78%{transform:translateY(-1px)}88%{transform:none}}@keyframes ki-printer-po{0%,18%{transform:none}30%{transform:translateY(5px)}36%{transform:translateY(5.5px)}46%{transform:translateY(10px)}52%{transform:translateY(10.5px)}64%{transform:translateY(16.5px)}74%{transform:translateY(14.5px)}84%,100%{transform:translateY(15px)}}@keyframes ki-printer-shd{0%,100%{transform:none}8%{transform:scaleX(1.05)}68%{transform:scaleX(1.04)}}@media (prefers-reduced-motion:reduce){.ki-printer *{animation:none!important}}`}</style>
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
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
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
      <clipPath id={`cp${uid}`}>
      <path d="M0 39.6h64V64H0z"/>
      </clipPath>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="58" rx="25" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="57.4" rx="13.64" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="pi">
      <path d="M21 4h22a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-22a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2Z" fill={`url(#p${uid})`}/>
      <path d="M21 4h22a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-22a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M21 4h22a2 2 0 0 1 2 2v14a2 2 0 0 1 -2 2h-22a2 2 0 0 1 -2 -2v-14a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23 9h12M23 13h16" style={{ stroke: "#cfc7b6" }} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <g className="bd">
      <path d="M14 15.5h36a4 4 0 0 1 4 4v3.5H10v-3.5a4 4 0 0 1 4-4z" fill={`url(#k${uid})`}/>
      <path d="M14 15.5h36a4 4 0 0 1 4 4v3.5H10v-3.5a4 4 0 0 1 4-4z" fill={`url(#s${uid})`}/>
      <path d="M14 15.5h36a4 4 0 0 1 4 4v3.5H10v-3.5a4 4 0 0 1 4-4z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.1 17.6h27.8a1.1 1.1 0 0 1 1.1 1.1v0a1.1 1.1 0 0 1 -1.1 1.1h-27.8a1.1 1.1 0 0 1 -1.1 -1.1v0a1.1 1.1 0 0 1 1.1 -1.1Z" fill="#2b2c31"/>
      <path d="M13 22h38a7 7 0 0 1 7 7v11a7 7 0 0 1 -7 7h-38a7 7 0 0 1 -7 -7v-11a7 7 0 0 1 7 -7Z" fill={`url(#w${uid})`}/>
      <path d="M13 22h38a7 7 0 0 1 7 7v11a7 7 0 0 1 -7 7h-38a7 7 0 0 1 -7 -7v-11a7 7 0 0 1 7 -7Z" fill={`url(#s${uid})`}/>
      <path d="M13 22h38a7 7 0 0 1 7 7v11a7 7 0 0 1 -7 7h-38a7 7 0 0 1 -7 -7v-11a7 7 0 0 1 7 -7Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M13 26.5h10a2 2 0 0 1 2 2v1.5a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-1.5a2 2 0 0 1 2 -2Z" fill={`url(#q${uid})`}/>
      <path d="M13 26.5h10a2 2 0 0 1 2 2v1.5a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-1.5a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M13 26.5h10a2 2 0 0 1 2 2v1.5a2 2 0 0 1 -2 2h-10a2 2 0 0 1 -2 -2v-1.5a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14 29.2h7" style={{ stroke: "oklch(.82 .14 var(--h))" }} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M40.3 29.3a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z" fill={`url(#k${uid})`}/>
      <path d="M40.3 29.3a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z" fill={`url(#s${uid})`}/>
      <path d="M40.3 29.3a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="bt">
      <path d="M46.4 29.3a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#b${uid})`}/>
      <path d="M46.4 29.3a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M46.4 29.3a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M13.8 37h36.4a1.8 1.8 0 0 1 1.8 1.8v0a1.8 1.8 0 0 1 -1.8 1.8h-36.4a1.8 1.8 0 0 1 -1.8 -1.8v0a1.8 1.8 0 0 1 1.8 -1.8Z" fill="#2b2c31"/>
      <path d="M13 40.6h38" stroke="#fff" strokeOpacity=".7" strokeWidth=".8"/>
      <path d="M17 24.6A4 0.9 0 1 0 9 24.6A4 0.9 0 1 0 17 24.6Z" fill="#fff" opacity="0.8"/>
      <path d="M12 47h40l-1.6 4.6a2 2 0 0 1-1.9 1.4H15.5a2 2 0 0 1-1.9-1.4z" fill={`url(#k${uid})`}/>
      <path d="M12 47h40l-1.6 4.6a2 2 0 0 1-1.9 1.4H15.5a2 2 0 0 1-1.9-1.4z" fill={`url(#s${uid})`}/>
      <path d="M12 47h40l-1.6 4.6a2 2 0 0 1-1.9 1.4H15.5a2 2 0 0 1-1.9-1.4z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g clipPath={`url(#cp${uid})`}>
      <g className="po">
      <path d="M17.5 21h29a1.5 1.5 0 0 1 1.5 1.5v18a1.5 1.5 0 0 1 -1.5 1.5h-29a1.5 1.5 0 0 1 -1.5 -1.5v-18a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#p${uid})`}/>
      <path d="M17.5 21h29a1.5 1.5 0 0 1 1.5 1.5v18a1.5 1.5 0 0 1 -1.5 1.5h-29a1.5 1.5 0 0 1 -1.5 -1.5v-18a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M17.5 21h29a1.5 1.5 0 0 1 1.5 1.5v18a1.5 1.5 0 0 1 -1.5 1.5h-29a1.5 1.5 0 0 1 -1.5 -1.5v-18a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M21.5 27h6a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1 -1.5 1.5h-6a1.5 1.5 0 0 1 -1.5 -1.5v-5a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#b${uid})`}/>
      <path d="M21.5 27h6a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1 -1.5 1.5h-6a1.5 1.5 0 0 1 -1.5 -1.5v-5a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M21.5 27h6a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1 -1.5 1.5h-6a1.5 1.5 0 0 1 -1.5 -1.5v-5a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 28.5h12M32 32.5h9M20 38.5h24" style={{ stroke: "#cfc7b6" }} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      </g>
    </svg>
  );
}

