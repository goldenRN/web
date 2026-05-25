'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

export default function SiteBehavior() {
  const pathname = usePathname();

  useEffect(() => {
    const backToTop = document.querySelector('.back-to-top');
    const onScroll = () => {
      if (!backToTop) return;
      if (window.scrollY > 100) {
        backToTop.style.display = 'flex';
      } else {
        backToTop.style.display = 'none';
      }
    };

    const onBackClick = (event) => {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (backToTop) {
      backToTop.style.display = 'none';
      backToTop.addEventListener('click', onBackClick);
    }
    window.addEventListener('scroll', onScroll);
    onScroll();

    const carousel = document.querySelector('.med-hero-carousel');
    let cleanupCarousel = () => {};

    if (carousel) {
      const slides = Array.from(carousel.querySelectorAll(':scope > .med-hero-slide'));
      if (slides.length > 1) {
        let current = 0;
        const nav = document.createElement('div');
        nav.className = 'owl-nav';
        nav.innerHTML = '<button type="button" class="owl-prev"><i class="bi bi-chevron-left"></i></button><button type="button" class="owl-next"><i class="bi bi-chevron-right"></i></button>';
        const dots = document.createElement('div');
        dots.className = 'owl-dots';

        const dotButtons = slides.map((_, index) => {
          const dot = document.createElement('button');
          dot.type = 'button';
          dot.className = 'owl-dot';
          dot.addEventListener('click', () => setActive(index));
          dots.appendChild(dot);
          return dot;
        });

        const setActive = (index) => {
          current = (index + slides.length) % slides.length;
          slides.forEach((slide, slideIndex) => {
            slide.classList.toggle('is-active', slideIndex === current);
          });
          dotButtons.forEach((dot, dotIndex) => {
            dot.classList.toggle('active', dotIndex === current);
          });
        };

        const next = () => setActive(current + 1);
        const prev = () => setActive(current - 1);

        nav.querySelector('.owl-next')?.addEventListener('click', next);
        nav.querySelector('.owl-prev')?.addEventListener('click', prev);
        carousel.appendChild(nav);
        carousel.appendChild(dots);
        setActive(0);
        const timer = window.setInterval(next, 5500);

        cleanupCarousel = () => {
          window.clearInterval(timer);
        };
      }
    }

    return () => {
      window.removeEventListener('scroll', onScroll);
      if (backToTop) backToTop.removeEventListener('click', onBackClick);
      cleanupCarousel();
    };
  }, [pathname]);

  return null;
}
