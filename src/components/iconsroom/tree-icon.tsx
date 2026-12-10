import { useId, type SVGProps } from "react";

// tree — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function TreeIcon({ size = 32, hue = 128, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-tree ${className}`}
      style={{ "--h": hue, "--h2": 25, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-tree{overflow:visible}.ki-tree *{transform-box:fill-box;transform-origin:center}.ki-tree [transform]{transform-box:view-box;transform-origin:0 0}.ki-tree .tr-tr{transform-box:view-box;transform-origin:32px 56px}.ki-tree .tr-cn{transform-box:view-box;transform-origin:32px 37px}.ki-tree .tr-f1{opacity:0}.ki-tree .tr-f2{opacity:0}.ki-tree:hover .tr-tr,.ki-tree.ki-on .tr-tr{animation:ki-tree-trunk 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-tree:hover .tr-cn,.ki-tree.ki-on .tr-cn{animation:ki-tree-crown 1300ms cubic-bezier(.45,0,.25,1) 50ms;animation-fill-mode:both}.ki-tree:hover .sh,.ki-tree.ki-on .sh{animation:ki-tree-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-tree:hover .tr-f1,.ki-tree.ki-on .tr-f1{animation:ki-tree-fly1 800ms cubic-bezier(.22,1,.36,1) 350ms;animation-fill-mode:both}.ki-tree:hover .tr-f2,.ki-tree.ki-on .tr-f2{animation:ki-tree-fly2 800ms cubic-bezier(.22,1,.36,1) 450ms;animation-fill-mode:both}@keyframes ki-tree-trunk{0%,100%{transform:none}10%{transform:rotate(2deg)}28%{transform:rotate(-4deg)}44%{transform:rotate(2.5deg)}60%{transform:rotate(-1.2deg)}76%{transform:rotate(.5deg)}}@keyframes ki-tree-crown{0%,100%{transform:none}12%{transform:rotate(3deg) scale(1.02,.97)}30%{transform:rotate(-9deg) translateX(-1px) scale(1.05,.95)}46%{transform:rotate(6deg) scale(.97,1.03)}62%{transform:rotate(-3deg) scale(1.01,.99)}78%{transform:rotate(1deg)}}@keyframes ki-tree-shd{0%,100%{transform:none}28%{transform:translateX(-3px) scaleX(1.06)}44%{transform:translateX(2px)}}@keyframes ki-tree-fly1{0%{opacity:0;transform:none}15%{opacity:1}100%{opacity:0;transform:translate(-26px,-2px) rotate(-260deg)}}@keyframes ki-tree-fly2{0%{opacity:0;transform:none}15%{opacity:1}100%{opacity:0;transform:translate(-8px,10px) rotate(-200deg)}}@media (prefers-reduced-motion:reduce){.ki-tree *{animation:none!important}}`}</style>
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
      <ellipse cx="33.5" cy="59" rx="18" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="9.3" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="tr-f1">
      <path d="M45 13C48.76 14.68 52.33 11.1 53 7C48.87 6.5 44.44 8.92 45 13Z" fill={`url(#b${uid})`}/>
      <path d="M45 13C48.76 14.68 52.33 11.1 53 7C48.87 6.5 44.44 8.92 45 13Z" fill={`url(#s${uid})`}/>
      <path d="M45 13C48.76 14.68 52.33 11.1 53 7C48.87 6.5 44.44 8.92 45 13Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="tr-f2">
      <path d="M14 21C15.06 17.54 11.61 14.99 8 15C7.99 18.61 10.54 22.06 14 21Z" fill={`url(#d${uid})`}/>
      <path d="M14 21C15.06 17.54 11.61 14.99 8 15C7.99 18.61 10.54 22.06 14 21Z" fill={`url(#s${uid})`}/>
      <path d="M14 21C15.06 17.54 11.61 14.99 8 15C7.99 18.61 10.54 22.06 14 21Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <g className="tr-tr">
      <path d="M27.5 56.5C29.5 51 30 44 30 35H34C34 44 34.5 51 36.5 56.5Z" fill={`url(#o${uid})`}/>
      <path d="M27.5 56.5C29.5 51 30 44 30 35H34C34 44 34.5 51 36.5 56.5Z" fill={`url(#s${uid})`}/>
      <path d="M27.5 56.5C29.5 51 30 44 30 35H34C34 44 34.5 51 36.5 56.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M33.5 44.5 39.5 38.5" stroke={`url(#o${uid})`} strokeWidth="2.6" strokeLinecap="round"/>
      <path d="M31 41v12" stroke="#fff" strokeOpacity=".3" strokeWidth="1" strokeLinecap="round"/>
      <g className="tr-cn">
      <path d="M17 22a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z" fill={`url(#d${uid})`}/>
      <path d="M17 22a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z" fill={`url(#s${uid})`}/>
      <path d="M17 22a15 15 0 1 0 30 0a15 15 0 1 0 -30 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10 28a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0Z" fill={`url(#d${uid})`}/>
      <path d="M10 28a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0Z" fill={`url(#s${uid})`}/>
      <path d="M10 28a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M35 28a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0Z" fill={`url(#d${uid})`}/>
      <path d="M35 28a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0Z" fill={`url(#s${uid})`}/>
      <path d="M35 28a9.5 9.5 0 1 0 19 0a9.5 9.5 0 1 0 -19 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16 13.5a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#d${uid})`}/>
      <path d="M16 13.5a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#s${uid})`}/>
      <path d="M16 13.5a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 13.5a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#d${uid})`}/>
      <path d="M32 13.5a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" fill={`url(#s${uid})`}/>
      <path d="M32 13.5a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15.5 20a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z" fill={`url(#b${uid})`}/>
      <path d="M15.5 20a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z" fill={`url(#s${uid})`}/>
      <path d="M15.5 20a10.5 10.5 0 1 0 21 0a10.5 10.5 0 1 0 -21 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32.5 18a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z" fill={`url(#b${uid})`}/>
      <path d="M32.5 18a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z" fill={`url(#s${uid})`}/>
      <path d="M32.5 18a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14.5 30.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" fill={`url(#b${uid})`}/>
      <path d="M14.5 30.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" fill={`url(#s${uid})`}/>
      <path d="M14.5 30.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M24.45 12.11A4.5 2 -40 1 0 17.55 17.89A4.5 2 -40 1 0 24.45 12.11Z" fill="#fff" opacity="0.7"/>
      <path d="M38.84 12.96A2.4 1.1 -40 1 0 35.16 16.04A2.4 1.1 -40 1 0 38.84 12.96Z" fill="#fff" opacity="0.6"/>
      <path d="M16.4 31a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" style={{ fill: "oklch(.6 .2 var(--h2))" }}/>
      <path d="M16.4 31a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M18.88 29.55A0.9 0.6 -30 1 0 17.32 30.45A0.9 0.6 -30 1 0 18.88 29.55Z" fill="#fff" opacity="0.9"/>
      <path d="M39.4 26a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" style={{ fill: "oklch(.6 .2 var(--h2))" }}/>
      <path d="M39.4 26a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M41.88 24.55A0.9 0.6 -30 1 0 40.32 25.45A0.9 0.6 -30 1 0 41.88 24.55Z" fill="#fff" opacity="0.9"/>
      <path d="M30.4 33.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" style={{ fill: "oklch(.6 .2 var(--h2))" }}/>
      <path d="M30.4 33.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M32.88 32.05A0.9 0.6 -30 1 0 31.32 32.95A0.9 0.6 -30 1 0 32.88 32.05Z" fill="#fff" opacity="0.9"/>
      <path d="M27.4 13a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" style={{ fill: "oklch(.6 .2 var(--h2))" }}/>
      <path d="M27.4 13a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M29.88 11.55A0.9 0.6 -30 1 0 28.32 12.45A0.9 0.6 -30 1 0 29.88 11.55Z" fill="#fff" opacity="0.9"/>
      </g>
      </g>
    </svg>
  );
}

