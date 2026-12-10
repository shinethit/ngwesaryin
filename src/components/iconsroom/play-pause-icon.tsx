import { useId, type SVGProps } from "react";

// play-pause — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function PlayPauseIcon({ size = 32, hue = 350, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-play-pause ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-play-pause{overflow:visible}.ki-play-pause *{transform-box:fill-box;transform-origin:center}.ki-play-pause [transform]{transform-box:view-box;transform-origin:0 0}.ki-play-pause .pa{opacity:0;transform:scale(.3)}.ki-play-pause .rp{opacity:0}.ki-play-pause:hover .bt,.ki-play-pause.ki-on .bt{animation:ki-play-pause-press 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-play-pause:hover .pl,.ki-play-pause.ki-on .pl{animation:ki-play-pause-pl 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-play-pause:hover .pa,.ki-play-pause.ki-on .pa{animation:ki-play-pause-pa 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-play-pause:hover .rp,.ki-play-pause.ki-on .rp{animation:ki-play-pause-rp 700ms cubic-bezier(.22,1,.36,1) 220ms;animation-fill-mode:both}.ki-play-pause:hover .sh,.ki-play-pause.ki-on .sh{animation:ki-play-pause-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-play-pause-press{0%,100%{transform:none}9%{transform:scale(1.04)}20%{transform:scale(.9)}32%{transform:scale(1.06)}44%{transform:scale(.98)}56%{transform:none}70%{transform:scale(.94)}82%{transform:scale(1.03)}92%{transform:scale(.995)}}@keyframes ki-play-pause-pl{0%,100%{transform:none;opacity:1}18%{transform:scale(.9);opacity:1}27%{transform:scale(.3) rotate(80deg);opacity:0}66%{transform:scale(.3) rotate(-60deg);opacity:0}80%{transform:scale(1.14);opacity:1}91%{transform:scale(.97)}}@keyframes ki-play-pause-pa{0%,18%{transform:scale(.3);opacity:0}34%{transform:scale(1.16);opacity:1}44%{transform:scale(.94);opacity:1}54%,60%{transform:none;opacity:1}68%,100%{transform:scale(.3);opacity:0}}@keyframes ki-play-pause-rp{0%{opacity:0;transform:scale(.95)}15%{opacity:.9}100%{opacity:0;transform:scale(1.22)}}@keyframes ki-play-pause-shd{0%,100%{transform:none}20%{transform:scaleX(.92)}32%{transform:scaleX(1.06)}70%{transform:scaleX(.95)}}@media (prefers-reduced-motion:reduce){.ki-play-pause *{animation:none!important}}`}</style>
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
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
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
      <ellipse cx="33.5" cy="58" rx="20" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="57.4" rx="10.54" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="rp">
      <path d="M8 30a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" stroke={`url(#b${uid})`} strokeWidth="2.2"/>
      </g>
      <g className="bt">
      <path d="M8 30a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" fill={`url(#mr${uid})`}/>
      <path d="M8 30a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" fill={`url(#s${uid})`}/>
      <path d="M8 30a24 24 0 1 0 48 0a24 24 0 1 0 -48 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12 30a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z" fill={`url(#b${uid})`}/>
      <path d="M12 30a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z" fill={`url(#s${uid})`}/>
      <path d="M12 30a20 20 0 1 0 40 0a20 20 0 1 0 -40 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M26.96 15.49A6 2.6 -42 1 0 18.04 23.51A6 2.6 -42 1 0 26.96 15.49Z" fill="#fff" opacity="0.75"/>
      <path d="M17.7 31A1.2 3.4 0 1 0 15.3 31A1.2 3.4 0 1 0 17.7 31Z" fill="#fff" opacity="0.45"/>
      <g className="pl">
      <path d="M27 19.8 42.6 30 27 40.2z" fill={`url(#w${uid})`} stroke={`url(#w${uid})`} strokeWidth="3.4" strokeLinejoin="round"/>
      <path d="M27 19.8 42.6 30 27 40.2z" fill={`url(#s${uid})`}/>
      </g>
      <g className="pa">
      <path d="M26.6 20h0a3.1 3.1 0 0 1 3.1 3.1v13.8a3.1 3.1 0 0 1 -3.1 3.1h0a3.1 3.1 0 0 1 -3.1 -3.1v-13.8a3.1 3.1 0 0 1 3.1 -3.1Z" fill={`url(#w${uid})`}/>
      <path d="M26.6 20h0a3.1 3.1 0 0 1 3.1 3.1v13.8a3.1 3.1 0 0 1 -3.1 3.1h0a3.1 3.1 0 0 1 -3.1 -3.1v-13.8a3.1 3.1 0 0 1 3.1 -3.1Z" fill={`url(#s${uid})`}/>
      <path d="M26.6 20h0a3.1 3.1 0 0 1 3.1 3.1v13.8a3.1 3.1 0 0 1 -3.1 3.1h0a3.1 3.1 0 0 1 -3.1 -3.1v-13.8a3.1 3.1 0 0 1 3.1 -3.1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M37.4 20h0a3.1 3.1 0 0 1 3.1 3.1v13.8a3.1 3.1 0 0 1 -3.1 3.1h0a3.1 3.1 0 0 1 -3.1 -3.1v-13.8a3.1 3.1 0 0 1 3.1 -3.1Z" fill={`url(#w${uid})`}/>
      <path d="M37.4 20h0a3.1 3.1 0 0 1 3.1 3.1v13.8a3.1 3.1 0 0 1 -3.1 3.1h0a3.1 3.1 0 0 1 -3.1 -3.1v-13.8a3.1 3.1 0 0 1 3.1 -3.1Z" fill={`url(#s${uid})`}/>
      <path d="M37.4 20h0a3.1 3.1 0 0 1 3.1 3.1v13.8a3.1 3.1 0 0 1 -3.1 3.1h0a3.1 3.1 0 0 1 -3.1 -3.1v-13.8a3.1 3.1 0 0 1 3.1 -3.1Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      </g>
    </svg>
  );
}

