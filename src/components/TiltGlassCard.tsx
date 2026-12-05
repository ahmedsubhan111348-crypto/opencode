import { useRef, useState, type ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';

interface TiltGlassCardProps {
  children: ReactNode;
  className?: string;
  maxTilt?: number;
  floatDelay?: number;
  enableFloat?: boolean;
}

export function TiltGlassCard({
  children,
  className = '',
  maxTilt = 4.5,
  floatDelay = 0,
  enableFloat = false,
}: TiltGlassCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, active: false });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: -py * maxTilt * 2,
      ry: px * maxTilt * 2,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 0, ry: 0, active: false });
  };

  return (
    <div
      className={enableFloat && !shouldReduceMotion ? 'animate-zg-float' : ''}
      style={
        enableFloat && !shouldReduceMotion && floatDelay
          ? { animationDelay: `${floatDelay}s` }
          : undefined
      }
    >
      <div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={
          shouldReduceMotion
            ? undefined
            : {
                transform: tilt.active
                  ? `perspective(1000px) rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translate3d(0, -6px, 0)`
                  : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0)',
                transition: tilt.active
                  ? 'transform 120ms ease-out'
                  : 'transform 340ms cubic-bezier(0.16, 1, 0.3, 1)',
              }
        }
        className={`glass-card will-change-transform ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
