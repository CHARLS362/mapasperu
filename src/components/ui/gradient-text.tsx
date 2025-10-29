import React, { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface GradientTextProps {
  children: ReactNode;
  className?: string;
  colors?: string[];
  animationSpeed?: number;
}

export const GradientText = React.forwardRef<HTMLDivElement, GradientTextProps>(
  (
    {
      children,
      className = '',
      colors = ['#40ffaa', '#4079ff', '#40ffaa'],
      animationSpeed = 8,
    },
    ref
  ) => {
    const gradientStyle = {
      backgroundImage: `linear-gradient(to right, ${colors.join(', ')})`,
      animationDuration: `${animationSpeed}s`,
    };

    return (
      <div
        ref={ref}
        className={cn(
          'inline-block text-transparent bg-clip-text animate-gradient',
          className
        )}
        style={{
          ...gradientStyle,
          backgroundSize: '200% 200%',
        }}
      >
        {children}
      </div>
    );
  }
);

GradientText.displayName = 'GradientText';
