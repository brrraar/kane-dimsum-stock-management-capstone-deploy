function BrandLogo({ size = "normal" }) {
  return (
    <div className="flex flex-col items-center text-white">
      <h1
        className={`font-serif font-bold leading-none tracking-[-3px] ${
          size === "large" ? "text-7xl" : "text-5xl"
        }`}
      >
        KanE
      </h1>

      <span
        className={`mt-1 font-medium tracking-[1px] ${
          size === "large" ? "text-base" : "text-xs"
        }`}
      >
        DIMSUM
      </span>
    </div>
  );
}

export default BrandLogo;
