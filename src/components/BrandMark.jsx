export default function BrandMark({ size = "md" }) {
  const height = size === "sm" ? "h-12" : "h-14";
  return (
    <img
      src="/brand/safehyre-logo.png"
      alt="SafeHyre"
      className={`block ${height} w-auto object-contain object-left`}
    />
  );
}
