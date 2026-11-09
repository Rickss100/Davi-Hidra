import React from 'react';
import { cn } from '@/lib/utils';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  centered?: boolean;
  className?: string;
}

export function BrandLogo({ size = 'md', centered = false, className }: BrandLogoProps) {
  const iconSizes = {
    sm: 'h-8 w-8 rounded-lg',
    md: 'h-9 w-9 rounded-[9px]',
    lg: 'h-12 w-12 rounded-xl'
  };

  const titleSizes = {
    sm: 'text-base',
    md: 'text-[19px]',
    lg: 'text-2xl sm:text-3xl'
  };

  const subtitleSizes = {
    sm: 'text-[9px]',
    md: 'text-[9.5px]',
    lg: 'text-[11px]'
  };

  return (
    <div
      className={cn(
        'flex items-center gap-2.5 select-none',
        centered && 'justify-center',
        className
      )}
    >
      {/* Arte Oficial MANTFRAI */}
      <img
        src="/icon.svg"
        alt="MAntifrAI — Método Antifrágil de Investimento"
        className={cn('shrink-0 shadow-md', iconSizes[size])}
      />
      <div className="text-left leading-tight">
        {/* Marca Bicolor MAntifrAI: M laranja + Antifr branco + AI laranja */}
        <span
          className={cn(
            'block font-black tracking-tight select-none',
            titleSizes[size]
          )}
        >
          <span className="text-amber-500">M</span>
          <span className="text-white">Antifr</span>
          <span className="text-amber-500">AI</span>
        </span>
        <span
          className={cn(
            'block font-bold uppercase tracking-[0.08em] text-slate-400',
            subtitleSizes[size]
          )}
        >
          MÉTODO ANTIFRÁGIL DE INVESTIMENTO
        </span>
      </div>
    </div>
  );
}
