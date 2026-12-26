interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = 'w-11 h-11' }: BrandMarkProps) {
  return (
    <img
      src="/assets/aistudio/Dr_Saleem_Tabani_Medical_Emblem_6d8848eb.png"
      alt="Dr. Saleem Tabani logo"
      referrerPolicy="no-referrer"
      className={`object-contain shrink-0 ${className}`}
    />
  );
}
