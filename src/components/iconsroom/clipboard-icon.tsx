import { useId, type SVGProps } from "react";

// clipboard — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function ClipboardIcon({ size = 32, hue = 145, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-clipboard ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-clipboard{overflow:visible}.ki-clipboard *{transform-box:fill-box;transform-origin:center}.ki-clipboard [transform]{transform-box:view-box;transform-origin:0 0}.ki-clipboard .bd{transform-origin:50% 100%}.ki-clipboard .cl{transform-origin:50% 0}.ki-clipboard .k1,.ki-clipboard .k2,.ki-clipboard .k3{stroke-dasharray:1}.ki-clipboard:hover .bd,.ki-clipboard.ki-on .bd{animation:ki-clipboard-bd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-clipboard:hover .cl,.ki-clipboard.ki-on .cl{animation:ki-clipboard-cl 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-clipboard:hover .sh,.ki-clipboard.ki-on .sh{animation:ki-clipboard-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-clipboard:hover .k1,.ki-clipboard.ki-on .k1{animation:ki-clipboard-ck 220ms cubic-bezier(.6,0,.3,1) 400ms;animation-fill-mode:both}.ki-clipboard:hover .k2,.ki-clipboard.ki-on .k2{animation:ki-clipboard-ck 220ms cubic-bezier(.6,0,.3,1) 580ms;animation-fill-mode:both}.ki-clipboard:hover .k3,.ki-clipboard.ki-on .k3{animation:ki-clipboard-ck 220ms cubic-bezier(.6,0,.3,1) 760ms;animation-fill-mode:both}@keyframes ki-clipboard-bd{0%,100%{transform:none}10%{transform:scale(1.04,.94)}26%{transform:translateY(-5px) rotate(-3deg) scale(.98,1.03)}40%{transform:translateY(0) scale(1.04,.96)}52%{transform:rotate(1.2deg)}64%{transform:rotate(-.6deg)}76%{transform:none}}@keyframes ki-clipboard-cl{0%,100%{transform:none}26%{transform:translateY(-1.5px) scaleY(1.12)}40%{transform:scaleY(.8)}52%{transform:scaleY(1.06)}64%{transform:none}}@keyframes ki-clipboard-shd{0%,100%{transform:none}10%{transform:scaleX(1.06)}26%{transform:scaleX(.84)}40%{transform:scaleX(1.06)}}@keyframes ki-clipboard-ck{0%{stroke-dashoffset:1}100%{stroke-dashoffset:0}}@media (prefers-reduced-motion:reduce){.ki-clipboard *{animation:none!important}}`}</style>
      <defs>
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
      <ellipse cx="33.5" cy="59" rx="21" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="11.16" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="bd">
      <path d="M17 9h30a6 6 0 0 1 6 6v36a6 6 0 0 1 -6 6h-30a6 6 0 0 1 -6 -6v-36a6 6 0 0 1 6 -6Z" fill={`url(#o${uid})`}/>
      <path d="M17 9h30a6 6 0 0 1 6 6v36a6 6 0 0 1 -6 6h-30a6 6 0 0 1 -6 -6v-36a6 6 0 0 1 6 -6Z" fill={`url(#s${uid})`}/>
      <path d="M17 9h30a6 6 0 0 1 6 6v36a6 6 0 0 1 -6 6h-30a6 6 0 0 1 -6 -6v-36a6 6 0 0 1 6 -6Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M16.5 14A1 3.5 0 1 0 14.5 14A1 3.5 0 1 0 16.5 14Z" fill="#fff" opacity="0.45"/>
      <path d="M17.5 14h29a2.5 2.5 0 0 1 2.5 2.5v34a2.5 2.5 0 0 1 -2.5 2.5h-29a2.5 2.5 0 0 1 -2.5 -2.5v-34a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#p${uid})`}/>
      <path d="M17.5 14h29a2.5 2.5 0 0 1 2.5 2.5v34a2.5 2.5 0 0 1 -2.5 2.5h-29a2.5 2.5 0 0 1 -2.5 -2.5v-34a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M17.5 14h29a2.5 2.5 0 0 1 2.5 2.5v34a2.5 2.5 0 0 1 -2.5 2.5h-29a2.5 2.5 0 0 1 -2.5 -2.5v-34a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M20.6 22h2.8a1.6 1.6 0 0 1 1.6 1.6v2.8a1.6 1.6 0 0 1 -1.6 1.6h-2.8a1.6 1.6 0 0 1 -1.6 -1.6v-2.8a1.6 1.6 0 0 1 1.6 -1.6Z" fill="#fff" style={{ stroke: "oklch(.78 .04 var(--h))" }} strokeWidth="1.4"/>
      <path d="M29 25h15" style={{ stroke: "#cfc7b6" }} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M20.6 31h2.8a1.6 1.6 0 0 1 1.6 1.6v2.8a1.6 1.6 0 0 1 -1.6 1.6h-2.8a1.6 1.6 0 0 1 -1.6 -1.6v-2.8a1.6 1.6 0 0 1 1.6 -1.6Z" fill="#fff" style={{ stroke: "oklch(.78 .04 var(--h))" }} strokeWidth="1.4"/>
      <path d="M29 34h15" style={{ stroke: "#cfc7b6" }} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path d="M20.6 40h2.8a1.6 1.6 0 0 1 1.6 1.6v2.8a1.6 1.6 0 0 1 -1.6 1.6h-2.8a1.6 1.6 0 0 1 -1.6 -1.6v-2.8a1.6 1.6 0 0 1 1.6 -1.6Z" fill="#fff" style={{ stroke: "oklch(.78 .04 var(--h))" }} strokeWidth="1.4"/>
      <path d="M29 43h15" style={{ stroke: "#cfc7b6" }} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="k1" pathLength="1" d="M19.6 24.6l2.6 2.8 5-6.4" style={{ stroke: "oklch(.62 .17 var(--h))" }} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="k2" pathLength="1" d="M19.6 33.6l2.6 2.8 5-6.4" style={{ stroke: "oklch(.62 .17 var(--h))" }} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
      <path className="k3" pathLength="1" d="M19.6 42.6l2.6 2.8 5-6.4" style={{ stroke: "oklch(.62 .17 var(--h))" }} strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round"/>
      <g className="cl">
      <path d="M23 7h18a3 3 0 0 1 3 3v4.5a2 2 0 0 1-2 2H22a2 2 0 0 1-2-2V10a3 3 0 0 1 3-3z" fill={`url(#m${uid})`}/>
      <path d="M23 7h18a3 3 0 0 1 3 3v4.5a2 2 0 0 1-2 2H22a2 2 0 0 1-2-2V10a3 3 0 0 1 3-3z" fill={`url(#s${uid})`}/>
      <path d="M23 7h18a3 3 0 0 1 3 3v4.5a2 2 0 0 1-2 2H22a2 2 0 0 1-2-2V10a3 3 0 0 1 3-3z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M31 3h2a3.5 3.5 0 0 1 3.5 3.5v0a3.5 3.5 0 0 1 -3.5 3.5h-2a3.5 3.5 0 0 1 -3.5 -3.5v0a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#m${uid})`}/>
      <path d="M31 3h2a3.5 3.5 0 0 1 3.5 3.5v0a3.5 3.5 0 0 1 -3.5 3.5h-2a3.5 3.5 0 0 1 -3.5 -3.5v0a3.5 3.5 0 0 1 3.5 -3.5Z" fill={`url(#s${uid})`}/>
      <path d="M31 3h2a3.5 3.5 0 0 1 3.5 3.5v0a3.5 3.5 0 0 1 -3.5 3.5h-2a3.5 3.5 0 0 1 -3.5 -3.5v0a3.5 3.5 0 0 1 3.5 -3.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M30.5 6.4a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0 -3 0Z" fill="#3a3b42"/>
      <path d="M27.4 9.2A2.4 0.7 0 1 0 22.6 9.2A2.4 0.7 0 1 0 27.4 9.2Z" fill="#fff" opacity="0.9"/>
      </g>
      </g>
    </svg>
  );
}

