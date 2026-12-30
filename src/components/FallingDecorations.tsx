import { Gift, Snowflake, Sparkles } from 'lucide-react';

const particles = Array.from({ length: 24 }, (_, index) => ({
  id: index,
  kind: index % 7 === 0 ? 'gift' : index % 5 === 0 ? 'sparkle' : 'snowflake',
  left: (index * 43) % 100,
  size: 12 + ((index * 7) % 9),
  duration: 13 + ((index * 11) % 12),
  delay: (index * 13) % 24,
  drift: index % 2 === 0 ? 'fall-right' : 'fall-left',
}));

export function FallingDecorations() {
  return (
    <div className="falling-decorations" aria-hidden="true">
      {particles.map((particle) => {
        const Icon = particle.kind === 'gift'
          ? Gift
          : particle.kind === 'sparkle'
            ? Sparkles
            : Snowflake;

        return (
          <Icon
            key={particle.id}
            className={`falling-decoration falling-decoration--${particle.kind} ${particle.drift}`}
            size={particle.size}
            strokeWidth={1.8}
            style={{
              left: `${particle.left}%`,
              animationDuration: `${particle.duration}s`,
              animationDelay: `-${particle.delay}s`,
            }}
          />
        );
      })}
    </div>
  );
}
