export default function Logo() {
  return (
    <span className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
      <svg width="38" height="36" viewBox="0 0 38 36" aria-hidden="true">
        <path fill="#ffcc57" d="M8 3H25L38 18 19 33H0Z" />
        <path fill="#0b0d11" d="M16 10 27 18 12 26Z" />
        <path stroke="#0b0d11" strokeWidth="3" d="M0 11H10M0 18H8M0 25H6" />
      </svg>
      <span>Movie<span className="text-[#ffcc57]">Sports</span></span>
    </span>
  );
}
