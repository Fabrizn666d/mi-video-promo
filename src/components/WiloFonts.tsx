import { useEffect, useState } from "react";
import { staticFile, useDelayRender } from "remotion";

const fontFaces = `
  @font-face {
    font-family: "FlexoRegular";
    src: url("${staticFile("fonts/flexo-regular.ttf")}") format("truetype");
    font-style: normal;
    font-weight: 400;
    font-display: block;
  }
  @font-face {
    font-family: "FlexoBold";
    src: url("${staticFile("fonts/flexo-bold.ttf")}") format("truetype");
    font-style: normal;
    font-weight: 700;
    font-display: block;
  }
`;

export const WiloFonts = () => {
  const { delayRender, continueRender, cancelRender } = useDelayRender();
  const [handle] = useState(() => delayRender("Cargando Flexo Regular y Bold"));

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const faces = await Promise.all([
          document.fonts.load('400 48px "FlexoRegular"'),
          document.fonts.load('700 48px "FlexoBold"'),
        ]);

        if (faces.some((family) => family.length === 0)) {
          throw new Error("Flexo Regular o Flexo Bold no está disponible.");
        }

        if (mounted) {
          continueRender(handle);
        }
      } catch (error) {
        if (mounted) {
          cancelRender(error);
        }
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, [cancelRender, continueRender, handle]);

  return <style>{fontFaces}</style>;
};
