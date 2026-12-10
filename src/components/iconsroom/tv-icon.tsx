import { useId, type SVGProps } from "react";

// tv — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function TvIcon({ size = 32, hue = 165, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-tv ${className}`}
      style={{ "--h": hue, "--h2": 200, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-tv{overflow:visible}.ki-tv *{transform-box:fill-box;transform-origin:center}.ki-tv [transform]{transform-box:view-box;transform-origin:0 0}.ki-tv .tv{transform-origin:50% 100%}.ki-tv .an{transform-origin:50% 100%}.ki-tv .ln{opacity:0}.ki-tv:hover .tv,.ki-tv.ki-on .tv{animation:ki-tv-tv 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-tv:hover .sc,.ki-tv.ki-on .sc{animation:ki-tv-sc 1300ms linear;animation-fill-mode:both}.ki-tv:hover .ln,.ki-tv.ki-on .ln{animation:ki-tv-ln 1300ms linear;animation-fill-mode:both}.ki-tv:hover .an,.ki-tv.ki-on .an{animation:ki-tv-an 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-tv:hover .sh,.ki-tv.ki-on .sh{animation:ki-tv-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-tv-tv{0%,100%{transform:none}8%{transform:scale(1.03,.95)}18%{transform:none}36%{transform:translateY(-2.5px) scale(.98,1.03)}48%{transform:scale(1.04,.96)}60%{transform:scale(.99,1.01)}72%{transform:none}}@keyframes ki-tv-sc{0%,100%{transform:none;opacity:1}8%{transform:scale(1,.06);opacity:1}14%{transform:scale(.05,.05);opacity:.8}17%,30%{transform:scale(.05,.05);opacity:0}36%{transform:scale(1,.06);opacity:1}42%{transform:scale(1,1.06);opacity:1;filter:brightness(1.5)}48%{transform:none;opacity:.45}52%{opacity:1;filter:brightness(1.2)}57%{opacity:.6}62%{opacity:1;filter:none}}@keyframes ki-tv-ln{0%,30%{opacity:0;transform:scaleX(.1)}34%{opacity:1;transform:none}42%,100%{opacity:0;transform:none}}@keyframes ki-tv-an{0%,100%{transform:none}8%{transform:rotate(3deg)}36%{transform:rotate(-7deg)}50%{transform:rotate(6deg)}63%{transform:rotate(-3deg)}76%{transform:rotate(1deg)}}@keyframes ki-tv-shd{0%,100%{transform:none}8%{transform:scaleX(1.05)}36%{transform:scaleX(.92)}48%{transform:scaleX(1.05)}}@media (prefers-reduced-motion:reduce){.ki-tv *{animation:none!important}}`}</style>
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
      <radialGradient id={`mr${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "#ffffff" }}/>
      <stop offset="0.25" style={{ stopColor: "#e3e6ea" }}/>
      <stop offset="0.5" style={{ stopColor: "#9aa0a9" }}/>
      <stop offset="0.7" style={{ stopColor: "#eef0f3" }}/>
      <stop offset="0.88" style={{ stopColor: "#6b717b" }}/>
      <stop offset="1" style={{ stopColor: "#9ca2ab" }}/>
      </radialGradient>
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
      <clipPath id={`cp${uid}`}>
      <path d="M17.5 24.5h18a5 5 0 0 1 5 5v11a5 5 0 0 1 -5 5h-18a5 5 0 0 1 -5 -5v-11a5 5 0 0 1 5 -5Z"/>
      </clipPath>
      <radialGradient id={`scr${uid}`} cx=".42" cy=".42" r=".75">
      <stop offset="0" style={{ stopColor: "oklch(.98 .04 var(--h2))" }}/>
      <stop offset=".55" style={{ stopColor: "oklch(.8 .13 var(--h2))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.55 .15 var(--h2))" }}/>
      </radialGradient>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="25" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="13.64" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="tv">
      <path d="M15 51.5 12.5 57M49 51.5 51.5 57" stroke={`url(#q${uid})`} strokeWidth="3.2" strokeLinecap="round"/>
      <g className="an">
      <path d="M31 17.5 21 5.5M33 17.5 44.5 4.5" stroke={`url(#mx${uid})`} strokeWidth="1.8" strokeLinecap="round"/>
      <path d="M18.6 5.2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M18.6 5.2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#s${uid})`}/>
      <path d="M18.6 5.2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M42.8 4.2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#mr${uid})`}/>
      <path d="M42.8 4.2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" fill={`url(#s${uid})`}/>
      <path d="M42.8 4.2a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25.5 18.5a6.5 5.5 0 0 1 13 0z" fill={`url(#q${uid})`}/>
      <path d="M25.5 18.5a6.5 5.5 0 0 1 13 0z" fill={`url(#s${uid})`}/>
      <path d="M25.5 18.5a6.5 5.5 0 0 1 13 0z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M14 17h36a9 9 0 0 1 9 9v18a9 9 0 0 1 -9 9h-36a9 9 0 0 1 -9 -9v-18a9 9 0 0 1 9 -9Z" fill={`url(#b${uid})`}/>
      <path d="M14 17h36a9 9 0 0 1 9 9v18a9 9 0 0 1 -9 9h-36a9 9 0 0 1 -9 -9v-18a9 9 0 0 1 9 -9Z" fill={`url(#s${uid})`}/>
      <path d="M14 17h36a9 9 0 0 1 9 9v18a9 9 0 0 1 -9 9h-36a9 9 0 0 1 -9 -9v-18a9 9 0 0 1 9 -9Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M14.98 20.53A4.5 1.3 -6 1 0 6.02 21.47A4.5 1.3 -6 1 0 14.98 20.53Z" fill="#fff" opacity="0.75"/>
      <path d="M17 21.5h19a7.5 7.5 0 0 1 7.5 7.5v12a7.5 7.5 0 0 1 -7.5 7.5h-19a7.5 7.5 0 0 1 -7.5 -7.5v-12a7.5 7.5 0 0 1 7.5 -7.5Z" fill={`url(#q${uid})`}/>
      <path d="M17 21.5h19a7.5 7.5 0 0 1 7.5 7.5v12a7.5 7.5 0 0 1 -7.5 7.5h-19a7.5 7.5 0 0 1 -7.5 -7.5v-12a7.5 7.5 0 0 1 7.5 -7.5Z" fill={`url(#s${uid})`}/>
      <path d="M17 21.5h19a7.5 7.5 0 0 1 7.5 7.5v12a7.5 7.5 0 0 1 -7.5 7.5h-19a7.5 7.5 0 0 1 -7.5 -7.5v-12a7.5 7.5 0 0 1 7.5 -7.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="sc" clipPath={`url(#cp${uid})`}>
      <path d="M17.5 24.5h18a5 5 0 0 1 5 5v11a5 5 0 0 1 -5 5h-18a5 5 0 0 1 -5 -5v-11a5 5 0 0 1 5 -5Z" fill={`url(#scr${uid})`}/>
      <path d="M12 27h30M12 30h30M12 33h30M12 36h30M12 39h30M12 42h30M12 45h30" stroke="#003" strokeOpacity=".08" strokeWidth="1"/>
      </g>
      <g className="ln">
      <path d="M13.3 34.2h26.4a0.8 0.8 0 0 1 0.8 0.8v0a0.8 0.8 0 0 1 -0.8 0.8h-26.4a0.8 0.8 0 0 1 -0.8 -0.8v0a0.8 0.8 0 0 1 0.8 -0.8Z" fill="#fff"/>
      </g>
      <path d="M20.62 25.7A3.6 1.3 -30 1 0 14.38 29.3A3.6 1.3 -30 1 0 20.62 25.7Z" fill="#fff" opacity="0.7"/>
      <path d="M47.4 29a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" fill={`url(#mr${uid})`}/>
      <path d="M47.4 29a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M47.4 29a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M51 29l1.8-2.2" stroke="#3a3d44" strokeWidth="1.2" strokeLinecap="round"/>
      <path d="M47.4 39a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" fill={`url(#mr${uid})`}/>
      <path d="M47.4 39a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M47.4 39a3.6 3.6 0 1 0 7.2 0a3.6 3.6 0 1 0 -7.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M51 39l-2-1.8" stroke="#3a3d44" strokeWidth="1.2" strokeLinecap="round"/>
      <path d="M47.5 45.5h7M47.5 48.5h7" stroke={`url(#q${uid})`} strokeWidth="1.5" strokeLinecap="round"/>
      </g>
    </svg>
  );
}

