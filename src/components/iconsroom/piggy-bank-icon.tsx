import { useId, type SVGProps } from "react";

// piggy-bank — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PiggyBankIcon({ size = 32, hue = 352, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-piggy-bank ${className}`}
      style={{ "--h": hue, "--h2": 84, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-piggy-bank{overflow:visible}.ki-piggy-bank *{transform-box:fill-box;transform-origin:center}.ki-piggy-bank [transform]{transform-box:view-box;transform-origin:0 0}.ki-piggy-bank .pg{transform-origin:50% 100%}.ki-piggy-bank .sp{opacity:0}.ki-piggy-bank:hover .cn,.ki-piggy-bank.ki-on .cn{animation:ki-piggy-bank-drop 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-piggy-bank:hover .pg,.ki-piggy-bank.ki-on .pg{animation:ki-piggy-bank-wig 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-piggy-bank:hover .sp,.ki-piggy-bank.ki-on .sp{animation:ki-piggy-bank-tw 600ms cubic-bezier(.22,1,.36,1) 420ms;animation-fill-mode:both}.ki-piggy-bank:hover .sh,.ki-piggy-bank.ki-on .sh{animation:ki-piggy-bank-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-piggy-bank-drop{0%,100%{transform:none;opacity:1}10%{transform:translateY(-3px) scale(.95,1.05);animation-timing-function:cubic-bezier(.5,0,.9,.5)}34%{transform:translateY(20px);opacity:1}35%,74%{transform:translateY(20px);opacity:0}75%{transform:translateY(-5px) scale(.3);opacity:0}90%{transform:scale(1.06);opacity:1}}@keyframes ki-piggy-bank-wig{0%,100%{transform:none}10%{transform:scale(1.03,.96)}34%{transform:none}40%{transform:scale(1.07,.91)}50%{transform:scale(.97,1.04) rotate(-5deg)}60%{transform:rotate(5deg)}70%{transform:rotate(-3deg)}80%{transform:rotate(1.4deg)}90%{transform:rotate(-.4deg)}}@keyframes ki-piggy-bank-tw{0%{opacity:0;transform:scale(0) rotate(-45deg)}40%{opacity:1;transform:scale(1.3) rotate(10deg)}100%{opacity:0;transform:scale(.5) rotate(45deg)}}@keyframes ki-piggy-bank-shd{0%,100%{transform:none}40%{transform:scaleX(1.08)}50%{transform:translateX(-1.5px)}60%{transform:translateX(1.5px)}70%{transform:translateX(-1px)}}@media (prefers-reduced-motion:reduce){.ki-piggy-bank *{animation:none!important}}`}</style>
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
      <ellipse cx="32.5" cy="59" rx="22" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="31.8" cy="58.4" rx="11.78" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="cn">
      <path d="M24.28 10.41a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" style={{ fill: "oklch(.62 .13 70)" }}/>
      <path d="M23.5 9.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" style={{ fill: "oklch(.83 .15 86)" }}/>
      <path d="M23.5 9.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" fill={`url(#s${uid})`}/>
      <path d="M23.5 9.5a6.5 6.5 0 1 0 13 0a6.5 6.5 0 1 0 -13 0Z" stroke={`url(#r${uid})`}/>
      <path d="M25.71 9.5a4.29 4.29 0 1 0 8.58 0a4.29 4.29 0 1 0 -8.58 0Z" style={{ stroke: "oklch(.66 .14 72)" }} strokeWidth="1"/>
      <path d="M29.32 5.56A2.08 1.04 -40 1 0 26.14 8.24A2.08 1.04 -40 1 0 29.32 5.56Z" fill="#fff" opacity="0.9"/>
      </g>
      <g className="pg">
      <path d="M24.5 44h0a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" fill={`url(#d${uid})`}/>
      <path d="M24.5 44h0a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M24.5 44h0a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M43.5 44h0a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" fill={`url(#d${uid})`}/>
      <path d="M43.5 44h0a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M43.5 44h0a3 3 0 0 1 3 3v4a3 3 0 0 1 -3 3h0a3 3 0 0 1 -3 -3v-4a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M18.5 45h0.5a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1 -3.5 3.5h-0.5a3.5 3.5 0 0 1 -3.5 -3.5v-4a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#d${uid})`}/>
      <path d="M18.5 45h0.5a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1 -3.5 3.5h-0.5a3.5 3.5 0 0 1 -3.5 -3.5v-4a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#s${uid})`}/>
      <path d="M18.5 45h0.5a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1 -3.5 3.5h-0.5a3.5 3.5 0 0 1 -3.5 -3.5v-4a3.5 3.5 0 0 1 3.5 -3.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M38.5 45h0.5a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1 -3.5 3.5h-0.5a3.5 3.5 0 0 1 -3.5 -3.5v-4a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#d${uid})`}/>
      <path d="M38.5 45h0.5a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1 -3.5 3.5h-0.5a3.5 3.5 0 0 1 -3.5 -3.5v-4a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#s${uid})`}/>
      <path d="M38.5 45h0.5a3.5 3.5 0 0 1 3.5 3.5v4a3.5 3.5 0 0 1 -3.5 3.5h-0.5a3.5 3.5 0 0 1 -3.5 -3.5v-4a3.5 3.5 0 0 1 3.5 -3.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M10 34.5c-3.2.2-4.8-2-3.6-3.6 1.2-1.6 3.6-.4 2.6 1.8" strokeWidth="1.7" strokeLinecap="round" style={{ stroke: "oklch(.64 .14 var(--h))" }}/>
      <path d="M9 36a21 16 0 1 0 42 0a21 16 0 1 0 -42 0z" fill={`url(#b${uid})`}/>
      <path d="M9 36a21 16 0 1 0 42 0a21 16 0 1 0 -42 0z" fill={`url(#s${uid})`}/>
      <path d="M9 36a21 16 0 1 0 42 0a21 16 0 1 0 -42 0z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M36.5 22.8c-.4-4.2 1-8.6 3.9-10.2 1-.5 2.1 0 2.5 1l3.5 7.4z" fill={`url(#d${uid})`}/>
      <path d="M36.5 22.8c-.4-4.2 1-8.6 3.9-10.2 1-.5 2.1 0 2.5 1l3.5 7.4z" fill={`url(#s${uid})`}/>
      <path d="M36.5 22.8c-.4-4.2 1-8.6 3.9-10.2 1-.5 2.1 0 2.5 1l3.5 7.4z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M51.5 30h0a4.5 4.5 0 0 1 4.5 4.5v2a4.5 4.5 0 0 1 -4.5 4.5h0a4.5 4.5 0 0 1 -4.5 -4.5v-2a4.5 4.5 0 0 1 4.5 -4.5Z" fill={`url(#b${uid})`}/>
      <path d="M51.5 30h0a4.5 4.5 0 0 1 4.5 4.5v2a4.5 4.5 0 0 1 -4.5 4.5h0a4.5 4.5 0 0 1 -4.5 -4.5v-2a4.5 4.5 0 0 1 4.5 -4.5Z" fill={`url(#s${uid})`}/>
      <path d="M51.5 30h0a4.5 4.5 0 0 1 4.5 4.5v2a4.5 4.5 0 0 1 -4.5 4.5h0a4.5 4.5 0 0 1 -4.5 -4.5v-2a4.5 4.5 0 0 1 4.5 -4.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M49.6 35.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z M52.4 35.5a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z" style={{ fill: "oklch(.45 .13 var(--h))" }}/>
      <path d="M40.8 29.5a1.7 1.7 0 1 0 3.4 0a1.7 1.7 0 1 0 -3.4 0Z" fill="#26272d"/>
      <path d="M41.45 29a0.55 0.55 0 1 0 1.1 0a0.55 0.55 0 1 0 -1.1 0Z" fill="#fff"/>
      <path d="M38.4 36a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" style={{ fill: "oklch(.72 .16 var(--h))" }} opacity=".5"/>
      <path d="M25.9 21h8.2a1.4 1.4 0 0 1 1.4 1.4v0a1.4 1.4 0 0 1 -1.4 1.4h-8.2a1.4 1.4 0 0 1 -1.4 -1.4v0a1.4 1.4 0 0 1 1.4 -1.4Z" style={{ fill: "oklch(.36 .1 var(--h))" }}/>
      <path d="M23.66 24.09A5.5 2.2 -32 1 0 14.34 29.91A5.5 2.2 -32 1 0 23.66 24.09Z" fill="#fff" opacity="0.75"/>
      <path d="M14.2 38A1.2 3.5 0 1 0 11.8 38A1.2 3.5 0 1 0 14.2 38Z" fill="#fff" opacity="0.45"/>
      </g>
      <g className="sp">
      <path d="M39 9.5Q39.56 12.44 42.5 13Q39.56 13.56 39 16.5Q38.44 13.56 35.5 13Q38.44 12.44 39 9.5Z" fill={`url(#c${uid})`}/>
      </g>
    </svg>
  );
}

