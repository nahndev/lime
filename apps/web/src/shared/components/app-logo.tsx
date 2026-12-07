import Image from "next/image";

export type AppLogoProps = {};

const AppLogo: React.FC<AppLogoProps> = () => {
  return (
    <Image
      src="/logo-brand.svg"
      width={380}
      height={120}
      alt="logo"
      className="h-auto w-full"
      preload
    />
  );
};

export default AppLogo;
