import { cn } from "cn";

type ServiceAvatarProps = {
  name: string;
  brandColor?: string;
  className?: string;
};

export function ServiceAvatar({
  name,
  brandColor,
  className,
}: ServiceAvatarProps) {
  const letter = name.trim().charAt(0).toLocaleUpperCase("tr-TR") || "?";

  return (
    <span
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground",
        className,
      )}
      style={brandColor ? { backgroundColor: brandColor } : undefined}
      aria-hidden="true"
    >
      {letter}
    </span>
  );
}
