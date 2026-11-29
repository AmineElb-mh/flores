/** Props voor `motion.*`: element schuift en fade in zodra het in beeld komt (één keer). */
export const reveal = (delay = 0, y = 28, amount = 0.3) =>
  ({
    initial: { opacity: 0, y },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, amount },
    transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
  }) as const
