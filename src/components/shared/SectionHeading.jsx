import './shared.css';

/** Centred section title (Figma "caption title": Josefin Sans 700 42, #1A0B5B). */
export function SectionHeading({ children, id }) {
  return (
    <h2 className="section-heading" id={id}>
      {children}
    </h2>
  );
}
