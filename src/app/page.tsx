/**
 * Root page — serves the decoy (PAKKT delivery landing page).
 * The actual app lives under /t/[slug]/
 */
export default function DecoyPage() {
  return (
    <iframe
      src="/decoy.html"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        border: 'none',
      }}
    />
  );
}
