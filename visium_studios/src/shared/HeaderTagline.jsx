function HeaderTagline({ children, theme = "dark", className = "" }) {
  const logo =
    theme === "light"
      ? "/assets/logo/visiumSingleLogoBlack.png"
      : "/assets/logo/Logo Icon - White.png";

  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <img
        src={logo}
        alt=""
        aria-hidden="true"
        className="h-[11px] w-[11px] shrink-0 object-contain md:h-[12px] md:w-[12px]"
      />
      <span>{children}</span>
    </span>
  );
}

export default HeaderTagline;
