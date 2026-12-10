import { useId, type SVGProps } from "react";

// music — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MusicIcon({ size = 32, hue = 300, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-music ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-music{overflow:visible}.ki-music *{transform-box:fill-box;transform-origin:center}.ki-music [transform]{transform-box:view-box;transform-origin:0 0}.ki-music .n1,.ki-music .n2{transform-origin:50% 100%}.ki-music .mu{transform-origin:50% 100%}.ki-music:hover .mu,.ki-music.ki-on .mu{animation:ki-music-sway 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-music:hover .n1,.ki-music.ki-on .n1{animation:ki-music-bop 500ms cubic-bezier(.45,0,.25,1) 150ms;animation-fill-mode:both}.ki-music:hover .n2,.ki-music.ki-on .n2{animation:ki-music-bop 500ms cubic-bezier(.45,0,.25,1) 350ms;animation-fill-mode:both}@keyframes ki-music-sway{0%,100%{transform:none}25%{transform:rotate(-7deg)}55%{transform:rotate(6deg)}80%{transform:rotate(-2deg)}}@keyframes ki-music-bop{0%,100%{transform:none}30%{transform:translateY(-6px) scale(.96,1.05)}60%{transform:translateY(0) scale(1.06,.93)}80%{transform:scale(.99,1.01)}}@media (prefers-reduced-motion:reduce){.ki-music *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
      </radialGradient>
      <linearGradient id={`bu${uid}`} gradientUnits="userSpaceOnUse" x1="14" y1="6" x2="50" y2="58">
      <stop offset="0" style={{ stopColor: "oklch(.95 .08 var(--h))" }}/>
      <stop offset=".5" style={{ stopColor: "oklch(.8 .16 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.58 .18 var(--h))" }}/>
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
      <g className="mu">
      <path d="M24.5 16 53 9.5v8L24.5 24z" fill={`url(#bu${uid})`}/>
      <g className="n1">
      <path d="M24.5 14h0a2.5 2.5 0 0 1 2.5 2.5v29a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-29a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#b${uid})`}/>
      <path d="M24.5 14h0a2.5 2.5 0 0 1 2.5 2.5v29a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-29a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M24.5 14h0a2.5 2.5 0 0 1 2.5 2.5v29a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-29a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g>
      <path d="M21.5 52.5c-4.6 1.6-9-.2-9.7-3.9-.8-3.7 2.4-7.6 7-8.9 4.6-1.3 8.6.6 9.2 4.1.6 3.6-2 7.1-6.5 8.7z" fill={`url(#b${uid})`}/>
      <path d="M21.5 52.5c-4.6 1.6-9-.2-9.7-3.9-.8-3.7 2.4-7.6 7-8.9 4.6-1.3 8.6.6 9.2 4.1.6 3.6-2 7.1-6.5 8.7z" fill={`url(#s${uid})`}/>
      <path d="M21.5 52.5c-4.6 1.6-9-.2-9.7-3.9-.8-3.7 2.4-7.6 7-8.9 4.6-1.3 8.6.6 9.2 4.1.6 3.6-2 7.1-6.5 8.7z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M18.36 44.4A2.6 1.3 -25 1 0 13.64 46.6A2.6 1.3 -25 1 0 18.36 44.4Z" fill="#fff" opacity="0.85"/>
      </g>
      <g className="n2">
      <path d="M53 8h0a2.5 2.5 0 0 1 2.5 2.5v29a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-29a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#b${uid})`}/>
      <path d="M53 8h0a2.5 2.5 0 0 1 2.5 2.5v29a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-29a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M53 8h0a2.5 2.5 0 0 1 2.5 2.5v29a2.5 2.5 0 0 1 -2.5 2.5h0a2.5 2.5 0 0 1 -2.5 -2.5v-29a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g>
      <path d="M50 46.5c-4.6 1.6-9-.2-9.7-3.9-.8-3.7 2.4-7.6 7-8.9 4.6-1.3 8.6.6 9.2 4.1.6 3.6-2 7.1-6.5 8.7z" fill={`url(#b${uid})`}/>
      <path d="M50 46.5c-4.6 1.6-9-.2-9.7-3.9-.8-3.7 2.4-7.6 7-8.9 4.6-1.3 8.6.6 9.2 4.1.6 3.6-2 7.1-6.5 8.7z" fill={`url(#s${uid})`}/>
      <path d="M50 46.5c-4.6 1.6-9-.2-9.7-3.9-.8-3.7 2.4-7.6 7-8.9 4.6-1.3 8.6.6 9.2 4.1.6 3.6-2 7.1-6.5 8.7z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      </g>
      <path d="M46.86 38.4A2.6 1.3 -25 1 0 42.14 40.6A2.6 1.3 -25 1 0 46.86 38.4Z" fill="#fff" opacity="0.85"/>
      </g>
      <path d="M24.5 16 53 9.5v8L24.5 24z" fill={`url(#s${uid})`}/>
      </g>
    </svg>
  );
}

