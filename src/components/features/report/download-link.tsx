import { buttonVariants } from "@/components/ui/button";

export function DownloadLink({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <a href={href} className={buttonVariants({ variant: "outline" })}>
      {children}
    </a>
  );
}
