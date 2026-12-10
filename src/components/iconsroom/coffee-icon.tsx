import { useId, type SVGProps } from "react";

// coffee — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function CoffeeIcon({ size = 32, hue = 275, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-coffee ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-coffee{overflow:visible}.ki-coffee *{transform-box:fill-box;transform-origin:center}.ki-coffee [transform]{transform-box:view-box;transform-origin:0 0}.ki-coffee .cf-mg{transform-origin:50% 100%}.ki-coffee .cf-s1{opacity:0}.ki-coffee .cf-s2{opacity:0}.ki-coffee .cf-s3{opacity:0}.ki-coffee .cf-cf{transform-origin:50% 50%}.ki-coffee:hover .cf-mg,.ki-coffee.ki-on .cf-mg{animation:ki-coffee-set 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-coffee:hover .cf-cf,.ki-coffee.ki-on .cf-cf{animation:ki-coffee-rip 1300ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-coffee:hover .cf-s1,.ki-coffee.ki-on .cf-s1{animation:ki-coffee-st1 1000ms cubic-bezier(.45,0,.25,1) 200ms;animation-fill-mode:both}.ki-coffee:hover .cf-s2,.ki-coffee.ki-on .cf-s2{animation:ki-coffee-st2 1000ms cubic-bezier(.45,0,.25,1) 320ms;animation-fill-mode:both}.ki-coffee:hover .cf-s3,.ki-coffee.ki-on .cf-s3{animation:ki-coffee-st1 1000ms cubic-bezier(.45,0,.25,1) 440ms;animation-fill-mode:both}@keyframes ki-coffee-set{0%,100%{transform:none}10%{transform:scale(1.05,.93)}24%{transform:translateY(-1.5px) scale(.97,1.04)}38%{transform:scale(1.02,.98)}52%{transform:none}}@keyframes ki-coffee-rip{0%,100%{transform:none}12%{transform:scale(1.06,.8)}26%{transform:scale(.86,1.3)}40%{transform:scale(1.06,.82)}54%{transform:scale(.97,1.1)}68%{transform:none}}@keyframes ki-coffee-st1{0%{opacity:0;transform:translateY(8px) scale(.5)}20%{opacity:1;transform:translateY(2px) scale(.9)}50%{opacity:1;transform:translate(2px,-4px) scale(1.05,1.15)}78%{opacity:1;transform:translate(-1.5px,-9px) scale(.95,1.1)}100%{opacity:0;transform:translate(0,-13px) scale(.6)}}@keyframes ki-coffee-st2{0%{opacity:0;transform:translateY(8px) scale(.5)}20%{opacity:1;transform:translateY(2px) scale(.95)}50%{opacity:1;transform:translate(-2px,-5px) scale(1.05,1.2)}78%{opacity:1;transform:translate(1.5px,-10px) scale(.95,1.1)}100%{opacity:0;transform:translate(0,-14px) scale(.6)}}@media (prefers-reduced-motion:reduce){.ki-coffee *{animation:none!important}}`}</style>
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
      <filter id={`g${uid}`} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2"/>
      <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/>
      </filter>
      <linearGradient id={`lav${uid}`} x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" style={{ stopColor: "oklch(.8 .045 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(.9 .03 var(--h))" }}/>
      </linearGradient>
      </defs>
      <g className="sh">
      <ellipse cx="31.5" cy="58.5" rx="22" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="30.8" cy="57.9" rx="11.78" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <path d="M11.5 52h37a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-37a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#o${uid})`}/>
      <path d="M11.5 52h37a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-37a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" fill={`url(#s${uid})`}/>
      <path d="M11.5 52h37a2.5 2.5 0 0 1 2.5 2.5v0a2.5 2.5 0 0 1 -2.5 2.5h-37a2.5 2.5 0 0 1 -2.5 -2.5v0a2.5 2.5 0 0 1 2.5 -2.5Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M12 53.4H47" stroke="#fff" strokeOpacity=".35" strokeWidth=".9" strokeLinecap="round"/>
      <g filter={`url(#g${uid})`}>
      <g className="cf-s1">
      <path d="M20.8 17a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z" fill={`url(#lav${uid})`}/>
      <path d="M23 11.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#lav${uid})`}/>
      <path d="M22.5 6.8a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#lav${uid})`}/>
      </g>
      <g className="cf-s2">
      <path d="M27.8 17a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z" fill={`url(#lav${uid})`}/>
      <path d="M30 11.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#lav${uid})`}/>
      <path d="M29.5 6.8a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#lav${uid})`}/>
      </g>
      <g className="cf-s3">
      <path d="M34.8 17a3.2 3.2 0 1 0 6.4 0a3.2 3.2 0 1 0 -6.4 0Z" fill={`url(#lav${uid})`}/>
      <path d="M37 11.5a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#lav${uid})`}/>
      <path d="M36.5 6.8a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0 -3.8 0Z" fill={`url(#lav${uid})`}/>
      </g>
      </g>
      <g className="cf-mg">
      <path d="M37.5 37a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M41.3 37a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0Z" fill={`url(#d${uid})`} fillRule="evenodd"/>
      <path d="M37.5 37a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M41.3 37a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0Z" fill={`url(#s${uid})`} fillRule="evenodd"/>
      <path d="M37.5 37a8 8 0 1 0 16 0a8 8 0 1 0 -16 0Z M41.3 37a4.2 4.2 0 1 0 8.4 0a4.2 4.2 0 1 0 -8.4 0Z" stroke={`url(#r${uid})`} strokeWidth="1" fillRule="evenodd"/>
      <path d="M15 23H45V44C45 49.5 40.5 53 35 53H25C19.5 53 15 49.5 15 44Z" fill={`url(#b${uid})`}/>
      <path d="M15 23H45V44C45 49.5 40.5 53 35 53H25C19.5 53 15 49.5 15 44Z" fill={`url(#s${uid})`}/>
      <path d="M15 23H45V44C45 49.5 40.5 53 35 53H25C19.5 53 15 49.5 15 44Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M15 23a15 4 0 1 0 30 0a15 4 0 1 0 -30 0Z" fill={`url(#d${uid})`}/>
      <path d="M15 23a15 4 0 1 0 30 0a15 4 0 1 0 -30 0Z" fill={`url(#s${uid})`}/>
      <path d="M15 23a15 4 0 1 0 30 0a15 4 0 1 0 -30 0Z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <g className="cf-cf">
      <path d="M17.4 24a12.6 2.8 0 1 0 25.2 0a12.6 2.8 0 1 0 -25.2 0Z" style={{ fill: "oklch(.38 .07 55)" }}/>
      <path d="M22 23.6a6 1.1 0 1 0 12 0a6 1.1 0 1 0 -12 0Z" style={{ fill: "oklch(.62 .08 65)" }} opacity=".7"/>
      </g>
      <path d="M21 31A1.5 6 0 1 0 18 31A1.5 6 0 1 0 21 31Z" fill="#fff" opacity="0.6"/>
      <path d="M25 22.2A3 0.6 0 1 0 19 22.2A3 0.6 0 1 0 25 22.2Z" fill="#fff" opacity="0.6"/>
      </g>
    </svg>
  );
}

