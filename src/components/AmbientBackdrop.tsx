export function AmbientBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
      style={{
        background:
          'radial-gradient(1200px 700px at 15% -10%, #0d1b4c 0%, transparent 60%), radial-gradient(900px 600px at 100% 40%, #0a1230 0%, transparent 60%), #05060a',
      }}
    >
      {/* Very faint star-dust dot pattern at 3% opacity */}
      <div
        className="absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(rgba(238, 241, 255, 0.035) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }}
      />

      {/* Orb 1: Royal Blue #3b6cff — 420px top-left */}
      <div className="bg-orb-1 fixed -top-24 -left-24 rounded-full pointer-events-none" />

      {/* Orb 2: Cyan #22d3ee — 360px right-middle */}
      <div className="bg-orb-2 fixed top-[38%] -right-24 rounded-full pointer-events-none" />

      {/* Orb 3: Soft Violet #8a7dff — 320px bottom-center */}
      <div className="bg-orb-3 fixed -bottom-28 left-1/2 -translate-x-1/2 rounded-full pointer-events-none" />
    </div>
  );
}
