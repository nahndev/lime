import Image from "next/image";

export type AppLogoProps = {};

const AppLogo: React.FC<AppLogoProps> = () => {
  return (
    <Image
      src="/logo.svg"
      width={128}
      height={115}
      alt="logo"
      className="h-auto w-32"
      preload
    />
  );
};

export default AppLogo;
