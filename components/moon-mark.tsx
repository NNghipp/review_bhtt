export function MoonMark({ big = false }: { big?: boolean }) {
  return <span className={`brand-mark moon-mark${big ? " big" : ""}`} aria-hidden="true">
    <svg viewBox="0 0 48 48" role="img"><path d="M31.8 7.1c-2.4 1.2-4.7 3-6.3 5.3a16.4 16.4 0 0 0 20.4 24.1A20 20 0 1 1 31.8 7.1Z"/><circle cx="34.7" cy="13.2" r="1.7"/><path className="moon-spark" d="m39.5 17 .8 2.1 2.1.8-2.1.8-.8 2.1-.8-2.1-2.1-.8 2.1-.8.8-2.1Z"/></svg>
  </span>;
}
