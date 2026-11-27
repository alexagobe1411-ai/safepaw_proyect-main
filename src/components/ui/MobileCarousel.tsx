import { Children, useEffect, useRef, useState, type ReactNode } from 'react';

interface MobileCarouselProps {
  children: ReactNode;
  className: string;
  label: string;
}

export default function MobileCarousel({ children, className, label }: MobileCarouselProps) {
  const slides = Children.toArray(children);
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const updateActiveSlide = () => {
      const center = track.getBoundingClientRect().left + track.clientWidth / 2;
      const items = Array.from(track.children) as HTMLElement[];
      let nearestIndex = 0;
      let nearestDistance = Number.POSITIVE_INFINITY;

      items.forEach((item, index) => {
        const rect = item.getBoundingClientRect();
        const distance = Math.abs(rect.left + rect.width / 2 - center);
        if (distance < nearestDistance) {
          nearestDistance = distance;
          nearestIndex = index;
        }
      });

      setActiveIndex(nearestIndex);
    };

    track.addEventListener('scroll', updateActiveSlide, { passive: true });
    window.addEventListener('resize', updateActiveSlide);
    updateActiveSlide();

    return () => {
      track.removeEventListener('scroll', updateActiveSlide);
      window.removeEventListener('resize', updateActiveSlide);
    };
  }, [slides.length]);

  const goToSlide = (index: number) => {
    const track = trackRef.current;
    const slide = track?.children[index] as HTMLElement | undefined;
    if (!track || !slide) return;

    slide.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  };

  return (
    <div className="mobile-carousel">
      <div
        ref={trackRef}
        className={'mobile-carousel__track ' + className}
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        {slides.map((slide, index) => (
          <div className="mobile-carousel__slide" key={index}>{slide}</div>
        ))}
      </div>
      <div className="mobile-carousel__pagination" role="group" aria-label={'Posición de ' + label}>
        {slides.map((_, index) => (
          <button
            key={index}
            type="button"
            className={'mobile-carousel__dot' + (activeIndex === index ? ' mobile-carousel__dot--active' : '')}
            aria-label={'Mostrar ' + label + ' ' + (index + 1) + ' de ' + slides.length}
            aria-current={activeIndex === index ? 'true' : undefined}
            onClick={() => goToSlide(index)}
          />
        ))}
      </div>
    </div>
  );
}
