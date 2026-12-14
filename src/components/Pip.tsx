import { useEffect, useState } from "react";
import { onTalking } from "@/lib/speech";

export function PipSvg() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" className="block w-full">
      <path d="M18 56 Q4 48 10 36 Q24 42 24 56Z" fill="#2f8be8" />
      <path d="M82 56 Q96 48 90 36 Q76 42 76 56Z" fill="#2f8be8" />
      <ellipse cx="50" cy="58" rx="34" ry="32" fill="#4aa8ff" />
      <ellipse cx="50" cy="70" rx="22" ry="19" fill="#fff" />
      <circle cx="38" cy="46" r="9" fill="#fff" /><circle cx="62" cy="46" r="9" fill="#fff" />
      <circle cx="40" cy="47" r="4.5" fill="#2a1f4d" /><circle cx="64" cy="47" r="4.5" fill="#2a1f4d" />
      <path d="M44 56 L56 56 L50 65Z" fill="#ffa63d" />
      <path d="M42 26 Q50 10 58 26" stroke="#2f8be8" strokeWidth="5" fill="none" strokeLinecap="round" />
      <circle cx="28" cy="60" r="5" fill="#ff9ccb" opacity=".7" /><circle cx="72" cy="60" r="5" fill="#ff9ccb" opacity=".7" />
    </svg>
  );
}

export function Pip({ size = 70, onClick, label }: { size?: number; onClick?: () => void; label?: string }) {
  const [talking, setTalking] = useState(false);
  useEffect(() => onTalking(setTalking), []);
  const cls = `shrink-0 ${talking ? "pip-talk" : ""}`;
  if (onClick)
    return (
      <button type="button" onClick={onClick} aria-label={label ?? "Pip"} className={`${cls} cursor-pointer rounded-full`} style={{ width: size }}>
        <PipSvg />
      </button>
    );
  return <div className={cls} style={{ width: size }}><PipSvg /></div>;
}
