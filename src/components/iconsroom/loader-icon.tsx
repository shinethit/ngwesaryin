import { useId, type SVGProps } from "react";

// loader — IconsRoom v2 (MIT). Plays on hover; add the class "ki-on" to play it from code.
// `hue` recolours the glass (0–360).
export function LoaderIcon({ size = 32, hue = 280, className = "", style, ...props }: SVGProps<SVGSVGElement> & { size?: number; hue?: number }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={`ki-loader ${className}`}
      style={{ "--h": hue, "--h2": hue, ...style } as React.CSSProperties}
      aria-hidden="true"
      {...props}
    >
      <style>{`.ki-loader{overflow:visible}.ki-loader *{transform-box:fill-box;transform-origin:center}.ki-loader [transform]{transform-box:view-box;transform-origin:0 0}.ki-loader .o1,.ki-loader .o2,.ki-loader .o3{transform-box:view-box;transform-origin:32px 32px}.ki-loader:hover .o1,.ki-loader.ki-on .o1{animation:ki-loader-orb 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-loader:hover .o2,.ki-loader.ki-on .o2{animation:ki-loader-orb 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-loader:hover .o3,.ki-loader.ki-on .o3{animation:ki-loader-orb 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}.ki-loader:hover .oc,.ki-loader.ki-on .oc{animation:ki-loader-oc 1400ms cubic-bezier(.45,0,.25,1);animation-fill-mode:both}@keyframes ki-loader-orb{0%{transform:none}45%{transform:rotate(180deg) scale(.5)}100%{transform:rotate(360deg)}}@keyframes ki-loader-oc{0%,100%{transform:none}45%{transform:scale(1.35)}70%{transform:scale(.92)}}@media (prefers-reduced-motion:reduce){.ki-loader *{animation:none!important}}`}</style>
      <defs>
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
      <filter id={`g${uid}`} x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="2"/>
      <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/>
      </filter>
      </defs>
      <g filter={`url(#g${uid})`}>
      <g className="o1">
      <path d="M24.5 13a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z" fill={`url(#bu${uid})`}/>
      </g>
      <g className="o2">
      <path d="M41 41.5a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z" fill={`url(#bu${uid})`}/>
      </g>
      <g className="o3">
      <path d="M8 41.5a7.5 7.5 0 1 0 15 0a7.5 7.5 0 1 0 -15 0Z" fill={`url(#bu${uid})`}/>
      </g>
      <g className="oc">
      <path d="M23 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z" fill={`url(#bu${uid})`}/>
      </g>
      </g>
      <g className="oc">
      <path d="M23 32a9 9 0 1 0 18 0a9 9 0 1 0 -18 0Z" fill={`url(#s${uid})`}/>
      </g>
    </svg>
  );
}

