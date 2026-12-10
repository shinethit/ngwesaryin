import { useId, type SVGProps } from "react";

// microphone — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function MicrophoneIcon({ size = 32, hue = 290, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-microphone ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-microphone{overflow:visible}.ki-microphone *{transform-box:fill-box;transform-origin:center}.ki-microphone [transform]{transform-box:view-box;transform-origin:0 0}.ki-microphone .hd,.ki-microphone .st{transform-origin:50% 100%}.ki-microphone .w1,.ki-microphone .w2{opacity:0}.ki-microphone .w1{transform-origin:100% 50%}.ki-microphone .w2{transform-origin:0% 50%}.ki-microphone:hover .hd,.ki-microphone.ki-on .hd{animation:ki-microphone-hd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-microphone:hover .st,.ki-microphone.ki-on .st{animation:ki-microphone-st 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-microphone:hover .w1,.ki-microphone.ki-on .w1{animation:ki-microphone-wl 600ms cubic-bezier(.22,1,.36,1) 640ms;animation-fill-mode:both}.ki-microphone:hover .w2,.ki-microphone.ki-on .w2{animation:ki-microphone-wr 600ms cubic-bezier(.22,1,.36,1) 700ms;animation-fill-mode:both}.ki-microphone:hover .sh,.ki-microphone.ki-on .sh{animation:ki-microphone-shd 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-microphone-hd{0%,100%{transform:none}8%{transform:translateY(-2px) scale(.98,1.02)}16%{transform:translateY(1.5px) scale(1.05,.94)}24%{transform:translateY(-1px)}32%{transform:translateY(1.5px) scale(1.05,.94)}40%{transform:translateY(-.5px)}52%{transform:scale(1.07)}62%{transform:scale(.97)}72%{transform:scale(1.03)}84%{transform:scale(.995)}}@keyframes ki-microphone-st{0%,100%{transform:none}16%,32%{transform:scale(1.02,.97)}24%,40%{transform:none}}@keyframes ki-microphone-wl{0%{opacity:0;transform:scale(.5)}20%{opacity:1}100%{opacity:0;transform:translateX(-3px) scale(1.15)}}@keyframes ki-microphone-wr{0%{opacity:0;transform:scale(.5)}20%{opacity:1}100%{opacity:0;transform:translateX(3px) scale(1.15)}}@keyframes ki-microphone-shd{0%,100%{transform:none}16%,32%{transform:scaleX(1.06)}52%{transform:scaleX(1.03)}}@media (prefers-reduced-motion:reduce){.ki-microphone *{animation:none!important}}`}</style>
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
      <linearGradient id={`m${uid}`} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#fbfcfd"/>
      <stop offset=".3" stopColor="#c3c8d0"/>
      <stop offset=".48" stopColor="#f1f3f6"/>
      <stop offset=".78" stopColor="#8d939d"/>
      <stop offset="1" stopColor="#5a606a"/>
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
      <clipPath id={`cp${uid}`}>
      <path d="M32 5h0a11 11 0 0 1 11 11v5a11 11 0 0 1 -11 11h0a11 11 0 0 1 -11 -11v-5a11 11 0 0 1 11 -11Z"/>
      </clipPath>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="17" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="8.68" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g className="w1">
      <path d="M15.5 9q-3.5 5 0 10" stroke={`url(#b${uid})`} strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M11 6q-6 8 0 16" stroke={`url(#b${uid})`} strokeWidth="1.9" strokeLinecap="round" opacity=".6"/>
      </g>
      <g className="w2">
      <path d="M48.5 9q3.5 5 0 10" stroke={`url(#b${uid})`} strokeWidth="2.2" strokeLinecap="round"/>
      <path d="M53 6q6 8 0 16" stroke={`url(#b${uid})`} strokeWidth="1.9" strokeLinecap="round" opacity=".6"/>
      </g>
      <g className="st">
      <path d="M22 51h20a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-20a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#q${uid})`}/>
      <path d="M22 51h20a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-20a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" fill={`url(#s${uid})`}/>
      <path d="M22 51h20a3 3 0 0 1 3 3v0a3 3 0 0 1 -3 3h-20a3 3 0 0 1 -3 -3v0a3 3 0 0 1 3 -3Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 38h0a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h0a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2Z" fill={`url(#m${uid})`}/>
      <path d="M32 38h0a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h0a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2Z" fill={`url(#s${uid})`}/>
      <path d="M32 38h0a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h0a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M17.5 22v3a14.5 14.5 0 0 0 29 0v-3" stroke={`url(#mx${uid})`} strokeWidth="3.4" strokeLinecap="round"/>
      <path d="M26 52.5A3 0.8 0 1 0 20 52.5A3 0.8 0 1 0 26 52.5Z" fill="#fff" opacity="0.4"/>
      </g>
      <g className="hd">
      <path d="M28.5 28h7a4.5 4.5 0 0 1 4.5 4.5v1a4.5 4.5 0 0 1 -4.5 4.5h-7a4.5 4.5 0 0 1 -4.5 -4.5v-1a4.5 4.5 0 0 1 4.5 -4.5Z" fill={`url(#q${uid})`}/>
      <path d="M28.5 28h7a4.5 4.5 0 0 1 4.5 4.5v1a4.5 4.5 0 0 1 -4.5 4.5h-7a4.5 4.5 0 0 1 -4.5 -4.5v-1a4.5 4.5 0 0 1 4.5 -4.5Z" fill={`url(#s${uid})`}/>
      <path d="M28.5 28h7a4.5 4.5 0 0 1 4.5 4.5v1a4.5 4.5 0 0 1 -4.5 4.5h-7a4.5 4.5 0 0 1 -4.5 -4.5v-1a4.5 4.5 0 0 1 4.5 -4.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M32 5h0a11 11 0 0 1 11 11v5a11 11 0 0 1 -11 11h0a11 11 0 0 1 -11 -11v-5a11 11 0 0 1 11 -11Z" fill={`url(#mr${uid})`}/>
      <path d="M32 5h0a11 11 0 0 1 11 11v5a11 11 0 0 1 -11 11h0a11 11 0 0 1 -11 -11v-5a11 11 0 0 1 11 -11Z" fill={`url(#s${uid})`}/>
      <path d="M32 5h0a11 11 0 0 1 11 11v5a11 11 0 0 1 -11 11h0a11 11 0 0 1 -11 -11v-5a11 11 0 0 1 11 -11Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g clipPath={`url(#cp${uid})`} opacity=".32">
      <path d="M20 9h24M20 12.5h24M20 16h24M20 26h24M20 29.5h24M24.5 4v30M28 4v30M31.5 4v30M35 4v30M38.5 4v30" stroke="#2a2c33" strokeWidth=".9"/>
      </g>
      <path d="M22.75 19h18.5a2.75 2.75 0 0 1 2.75 2.75v0a2.75 2.75 0 0 1 -2.75 2.75h-18.5a2.75 2.75 0 0 1 -2.75 -2.75v0a2.75 2.75 0 0 1 2.75 -2.75Z" fill={`url(#b${uid})`}/>
      <path d="M22.75 19h18.5a2.75 2.75 0 0 1 2.75 2.75v0a2.75 2.75 0 0 1 -2.75 2.75h-18.5a2.75 2.75 0 0 1 -2.75 -2.75v0a2.75 2.75 0 0 1 2.75 -2.75Z" fill={`url(#s${uid})`}/>
      <path d="M22.75 19h18.5a2.75 2.75 0 0 1 2.75 2.75v0a2.75 2.75 0 0 1 -2.75 2.75h-18.5a2.75 2.75 0 0 1 -2.75 -2.75v0a2.75 2.75 0 0 1 2.75 -2.75Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M28.8 8.57A3 1.8 -40 1 0 24.2 12.43A3 1.8 -40 1 0 28.8 8.57Z" fill="#fff" opacity="0.85"/>
      <path d="M26.5 20.6A2 0.7 0 1 0 22.5 20.6A2 0.7 0 1 0 26.5 20.6Z" fill="#fff" opacity="0.7"/>
      </g>
      <path d="M14.9 23.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#mr${uid})`}/>
      <path d="M14.9 23.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M14.9 23.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M43.9 23.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#mr${uid})`}/>
      <path d="M43.9 23.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#s${uid})`}/>
      <path d="M43.9 23.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
    </svg>
  );
}

