import { useEffect, useState } from 'react';

/**
 * Lightweight IntersectionObserver hook that returns true while an element
 * is near/inside the viewport so Three.js <Canvas> can pause rendering off-screen.
 */
export function useWebGLInView(
  ref: React.RefObject<Element | null>,
  rootMargin = '180px'
): boolean {
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { rootMargin }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [ref, rootMargin]);

  return inView;
}
