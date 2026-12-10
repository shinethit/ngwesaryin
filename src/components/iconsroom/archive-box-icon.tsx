import { useId, type SVGProps } from "react";

// archive-box — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ArchiveBoxIcon({ size = 32, hue = 222, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-archive-box ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-archive-box{overflow:visible}.ki-archive-box *{transform-box:fill-box;transform-origin:center}.ki-archive-box [transform]{transform-box:view-box;transform-origin:0 0}.ki-archive-box .bx{transform-origin:50% 100%}.ki-archive-box .ld{transform-origin:50% 100%}.ki-archive-box:hover .ld,.ki-archive-box.ki-on .ld{animation:ki-archive-box-ld 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-archive-box:hover .pp,.ki-archive-box.ki-on .pp{animation:ki-archive-box-pp 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-archive-box:hover .bx,.ki-archive-box.ki-on .bx{animation:ki-archive-box-bx 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-archive-box:hover .sh,.ki-archive-box.ki-on .sh{animation:ki-archive-box-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-archive-box-ld{0%,100%{transform:none}10%{transform:translateY(1.5px) scale(1.03,.88)}26%{transform:translateY(-15px) rotate(-6deg)}38%{transform:translateY(-13px) rotate(4deg)}50%{transform:translateY(-14px) rotate(-2deg)}62%{transform:translateY(-14px) rotate(.5deg)}74%{transform:translateY(0) scale(1.06,.84)}84%{transform:translateY(-1.5px) scale(.98,1.04)}92%{transform:none}}@keyframes ki-archive-box-pp{0%,16%,100%{transform:none}34%{transform:translateY(-13px) rotate(-1deg)}44%{transform:translateY(-10px) rotate(1deg)}54%{transform:translateY(-12px)}70%{transform:none}}@keyframes ki-archive-box-bx{0%,100%{transform:none}10%{transform:scale(1.04,.94)}22%,72%{transform:none}76%{transform:scale(1.05,.93)}86%{transform:scale(.98,1.02)}}@keyframes ki-archive-box-shd{0%,100%{transform:none}10%{transform:scaleX(1.05)}76%{transform:scaleX(1.08)}}@media (prefers-reduced-motion:reduce){.ki-archive-box *{animation:none!important}}`}</style>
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
      <radialGradient id={`p${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#fffefb" }}/>
      <stop offset="0.5" style={{ stopColor: "#f6f1e7" }}/>
      <stop offset="0.85" style={{ stopColor: "#ddd5c5" }}/>
      <stop offset="1" style={{ stopColor: "#e8e1d3" }}/>
      </radialGradient>
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
      </linearGradient>
      <linearGradient id={`o${uid}`} x1="0" y1="0" x2="1" y2=".3">
      <stop offset="0" stopColor="#d9a46c"/>
      <stop offset=".5" stopColor="#b47640"/>
      <stop offset="1" stopColor="#7f4c24"/>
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
      <ellipse cx="33.5" cy="59" rx="24" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.02" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="bx">
      <g className="pp">
      <path d="M18 31h9.5l2-3H45a2 2 0 0 1 2 2v20H18z" fill={`url(#b${uid})`}/>
      <path d="M18 31h9.5l2-3H45a2 2 0 0 1 2 2v20H18z" fill={`url(#s${uid})`}/>
      <path d="M18 31h9.5l2-3H45a2 2 0 0 1 2 2v20H18z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M22.5 29.5h20a1.5 1.5 0 0 1 1.5 1.5v17a1.5 1.5 0 0 1 -1.5 1.5h-20a1.5 1.5 0 0 1 -1.5 -1.5v-17a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#p${uid})`}/>
      <path d="M22.5 29.5h20a1.5 1.5 0 0 1 1.5 1.5v17a1.5 1.5 0 0 1 -1.5 1.5h-20a1.5 1.5 0 0 1 -1.5 -1.5v-17a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M22.5 29.5h20a1.5 1.5 0 0 1 1.5 1.5v17a1.5 1.5 0 0 1 -1.5 1.5h-20a1.5 1.5 0 0 1 -1.5 -1.5v-17a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25 33.5h13M25 37.5h15" style={{ stroke: "#cfc7b6" }} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
      </g>
      <path d="M10 27h44l-2.4 26.2a4 4 0 0 1-4 3.8H16.4a4 4 0 0 1-4-3.8z" fill={`url(#o${uid})`}/>
      <path d="M10 27h44l-2.4 26.2a4 4 0 0 1-4 3.8H16.4a4 4 0 0 1-4-3.8z" fill={`url(#s${uid})`}/>
      <path d="M10 27h44l-2.4 26.2a4 4 0 0 1-4 3.8H16.4a4 4 0 0 1-4-3.8z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10.4 31h43.2" stroke="#000" strokeOpacity=".12" strokeWidth="1.4"/>
      <path d="M28.3 32h7.4a2.3 2.3 0 0 1 2.3 2.3v0a2.3 2.3 0 0 1 -2.3 2.3h-7.4a2.3 2.3 0 0 1 -2.3 -2.3v0a2.3 2.3 0 0 1 2.3 -2.3Z" fill={`url(#q${uid})`}/>
      <path d="M28.3 32h7.4a2.3 2.3 0 0 1 2.3 2.3v0a2.3 2.3 0 0 1 -2.3 2.3h-7.4a2.3 2.3 0 0 1 -2.3 -2.3v0a2.3 2.3 0 0 1 2.3 -2.3Z" fill={`url(#s${uid})`}/>
      <path d="M28.3 32h7.4a2.3 2.3 0 0 1 2.3 2.3v0a2.3 2.3 0 0 1 -2.3 2.3h-7.4a2.3 2.3 0 0 1 -2.3 -2.3v0a2.3 2.3 0 0 1 2.3 -2.3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M23.5 40h17a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1 -2.5 2.5h-17a2.5 2.5 0 0 1 -2.5 -2.5v-6.5a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#m${uid})`}/>
      <path d="M23.5 40h17a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1 -2.5 2.5h-17a2.5 2.5 0 0 1 -2.5 -2.5v-6.5a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M23.5 40h17a2.5 2.5 0 0 1 2.5 2.5v6.5a2.5 2.5 0 0 1 -2.5 2.5h-17a2.5 2.5 0 0 1 -2.5 -2.5v-6.5a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24.5 42h15a1.5 1.5 0 0 1 1.5 1.5v4.5a1.5 1.5 0 0 1 -1.5 1.5h-15a1.5 1.5 0 0 1 -1.5 -1.5v-4.5a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#p${uid})`}/>
      <path d="M24.5 42h15a1.5 1.5 0 0 1 1.5 1.5v4.5a1.5 1.5 0 0 1 -1.5 1.5h-15a1.5 1.5 0 0 1 -1.5 -1.5v-4.5a1.5 1.5 0 0 1 1.5 -1.5Z" fill={`url(#s${uid})`}/>
      <path d="M24.5 42h15a1.5 1.5 0 0 1 1.5 1.5v4.5a1.5 1.5 0 0 1 -1.5 1.5h-15a1.5 1.5 0 0 1 -1.5 -1.5v-4.5a1.5 1.5 0 0 1 1.5 -1.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M26 45.8h12" style={{ stroke: "oklch(.62 .17 var(--h))" }} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M15 33.05A1 4 3 1 0 13 32.95A1 4 3 1 0 15 33.05Z" fill="#fff" opacity="0.4"/>
      </g>
      <g className="ld">
      <path d="M10.5 18h43a3.5 3.5 0 0 1 3.5 3.5v3a3.5 3.5 0 0 1 -3.5 3.5h-43a3.5 3.5 0 0 1 -3.5 -3.5v-3a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#o${uid})`}/>
      <path d="M10.5 18h43a3.5 3.5 0 0 1 3.5 3.5v3a3.5 3.5 0 0 1 -3.5 3.5h-43a3.5 3.5 0 0 1 -3.5 -3.5v-3a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#s${uid})`}/>
      <path d="M10.5 18h43a3.5 3.5 0 0 1 3.5 3.5v3a3.5 3.5 0 0 1 -3.5 3.5h-43a3.5 3.5 0 0 1 -3.5 -3.5v-3a3.5 3.5 0 0 1 3.5 -3.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M8.5 25.6h47" stroke="#000" strokeOpacity=".14" strokeWidth="1.4"/>
      <path d="M18.5 20.6A4.5 1 0 1 0 9.5 20.6A4.5 1 0 1 0 18.5 20.6Z" fill="#fff" opacity="0.6"/>
      </g>
    </svg>
  );
}

