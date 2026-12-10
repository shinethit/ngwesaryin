import { useId, type SVGProps } from "react";

// droplet — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function DropletIcon({ size = 32, hue = 225, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-droplet ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-droplet{overflow:visible}.ki-droplet *{transform-box:fill-box;transform-origin:center}.ki-droplet [transform]{transform-box:view-box;transform-origin:0 0}.ki-droplet .dp{transform-origin:50% 100%}.ki-droplet .s1,.ki-droplet .s2,.ki-droplet .s3{opacity:0}.ki-droplet:hover .dp,.ki-droplet.ki-on .dp{animation:ki-droplet-splash 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-droplet:hover .sh,.ki-droplet.ki-on .sh{animation:ki-droplet-shd 1200ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-droplet:hover .s1,.ki-droplet.ki-on .s1{animation:ki-droplet-j1 800ms cubic-bezier(.22,1,.36,1) 300ms;animation-fill-mode:both}.ki-droplet:hover .s2,.ki-droplet.ki-on .s2{animation:ki-droplet-j2 800ms cubic-bezier(.22,1,.36,1) 300ms;animation-fill-mode:both}.ki-droplet:hover .s3,.ki-droplet.ki-on .s3{animation:ki-droplet-j3 800ms cubic-bezier(.22,1,.36,1) 320ms;animation-fill-mode:both}@keyframes ki-droplet-splash{0%,100%{transform:none}14%{transform:translateY(-7px) scale(.9,1.1)}30%{transform:translateY(0) scale(1.22,.76)}44%{transform:translateY(-3px) scale(.9,1.12)}58%{transform:scale(1.07,.94)}72%{transform:scale(.97,1.03)}86%{transform:scale(1.01,.99)}}@keyframes ki-droplet-shd{0%,100%{transform:none}14%{transform:scaleX(.8)}30%{transform:scaleX(1.25)}44%{transform:scaleX(.9)}}@keyframes ki-droplet-j1{0%{opacity:0;transform:none}10%{opacity:1}100%{opacity:0;transform:translate(-17px,-12px) scale(.4)}}@keyframes ki-droplet-j2{0%{opacity:0;transform:none}10%{opacity:1}100%{opacity:0;transform:translate(17px,-14px) scale(.4)}}@keyframes ki-droplet-j3{0%{opacity:0;transform:none}10%{opacity:1}100%{opacity:0;transform:translate(3px,-26px) scale(.3)}}@media (prefers-reduced-motion:reduce){.ki-droplet *{animation:none!important}}`}</style>
      <defs>
      <radialGradient id={`b${uid}`} cx=".42" cy=".36" r=".8" fx="0.3" fy="0.2">
      <stop offset="0" style={{ stopColor: "oklch(0.97 0.063 var(--h))" }}/>
      <stop offset="0.32" style={{ stopColor: "oklch(0.84 0.144 var(--h))" }}/>
      <stop offset="0.72" style={{ stopColor: "oklch(0.64 0.18 var(--h))" }}/>
      <stop offset="0.9" style={{ stopColor: "oklch(0.55 0.17099999999999999 var(--h))" }}/>
      <stop offset="1" style={{ stopColor: "oklch(0.64 0.153 var(--h))" }}/>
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
      <filter id={`g${uid}`} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2"/>
      <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/>
      </filter>
      </defs>
      <g className="sh">
      <ellipse cx="33.5" cy="59" rx="16" ry="4" fill={`url(#sh${uid})`}/>
      <ellipse cx="32.8" cy="58.4" rx="8.06" ry="1.9" fill={`url(#sk${uid})`}/>
      </g>
      <g filter={`url(#g${uid})`}>
      <g className="dp">
      <path d="M32 7C30 11 15 26.5 15 38.5a17 17 0 0 0 34 0C49 26.5 34 11 32 7z" fill={`url(#b${uid})`}/>
      </g>
      <g className="s1">
      <path d="M29 50a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z" fill={`url(#b${uid})`}/>
      </g>
      <g className="s2">
      <path d="M29.4 50a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0 -5.2 0Z" fill={`url(#b${uid})`}/>
      </g>
      <g className="s3">
      <path d="M29.8 50a2.2 2.2 0 1 0 4.4 0a2.2 2.2 0 1 0 -4.4 0Z" fill={`url(#b${uid})`}/>
      </g>
      </g>
      <g className="dp">
      <path d="M32 7C30 11 15 26.5 15 38.5a17 17 0 0 0 34 0C49 26.5 34 11 32 7z" fill={`url(#s${uid})`}/>
      <path d="M32 7C30 11 15 26.5 15 38.5a17 17 0 0 0 34 0C49 26.5 34 11 32 7z" stroke={`url(#r${uid})`} strokeWidth="1"/>
      <path d="M25.78 36.74A2.4 5 18 1 0 21.22 35.26A2.4 5 18 1 0 25.78 36.74Z" fill="#fff" opacity="0.8"/>
      <path d="M26.3 46A1.3 1.3 0 1 0 23.7 46A1.3 1.3 0 1 0 26.3 46Z" fill="#fff" opacity="0.55"/>
      </g>
    </svg>
  );
}

