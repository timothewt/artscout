export const AnimatedBackground = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
    <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-br from-[#3e185f]/30 to-[#7c3aed]/30 rounded-full blur-[140px] animate-pulse" />
    <div className="absolute bottom-0 left-0 w-[28rem] h-[28rem] bg-gradient-to-br from-orange-400/30 to-orange-500/30 rounded-full blur-[120px] animate-pulse delay-1000" />
    <div className="absolute top-1/2 left-1/2 w-80 h-80 bg-gradient-to-br from-[#7c3aed]/20 to-[#3e185f]/20 rounded-full blur-[100px] animate-pulse delay-2000" />
  </div>
);
