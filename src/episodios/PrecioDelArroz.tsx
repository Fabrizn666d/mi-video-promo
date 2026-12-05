import type { CSSProperties, ReactNode } from "react";
import {
  AbsoluteFill,
  Img,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { WiloFonts } from "../components/WiloFonts";
import { KineticCaptions } from "../components/pro/KineticCaptions";
import { DeviceMockup3D } from "../components/pro/DeviceMockup3D";
import { motionEasing, motionSpring } from "../components/pro/motion";
import "./precio-del-arroz.css";

const asset = (name: string) =>
  staticFile("episodios/precio-del-arroz/" + name);
const frameAt = (s: number) => Math.round(s * 30);
// Cues from this episode's recording. Times are absolute seconds.
const cuts = [0, 11.5, 24.24, 27.57, 39.17, 45.4, 54.85, 64.2];
const rise = (frame: number, fps: number) =>
  spring({ frame: Math.max(0, frame), fps, config: motionSpring });

function Label({ children }: { children: ReactNode }) {
  return (
    <div className="rice-kicker">
      <i />
      {children}
    </div>
  );
}

function Pack({ style }: { style?: CSSProperties }) {
  return <Img src={asset("arroz.webp")} className="rice-pack" style={style} />;
}

function Hook() {
  const f = useCurrentFrame(),
    { fps } = useVideoConfig();
  const second = f >= frameAt(4.22);
  const enter = rise(f - (second ? frameAt(4.22) : 0), fps);
  return (
    <AbsoluteFill className="rice-paper">
      <Label>En la bodega</Label>
      <h1 className="rice-title">
        ¿Cuánto cuesta
        <br />
        este arroz?
      </h1>
      <div className="rice-halo" />
      <Pack
        style={{
          height: 655,
          top: 622,
          left: 284,
          transform: `rotate(${-8 + 3 * Math.sin(f / 53)}deg) translateY(${7 * Math.sin(f / 21)}px)`,
        }}
      />
      {f >= frameAt(2.12) && (
        <div
          className="rice-tag"
          style={{
            transform: `rotate(${second ? 5 : -5}deg) scale(${0.8 + 0.2 * enter})`,
          }}
        >
          <small>{second ? "¿O cuesta…?" : "¿Cuesta…?"}</small>
          {second ? "S/ 209.00" : "S/ 4.20"}
        </div>
      )}
      {f >= frameAt(7.0) && (
        <div className="rice-note">Mismo producto. Dos precios.</div>
      )}
    </AbsoluteFill>
  );
}

function Chat() {
  const f = useCurrentFrame(),
    { fps } = useVideoConfig();
  const messages = [
    { at: 0, text: "¿A cuánto el arroz verde?", mine: true },
    { at: 8.02, text: "Cuatro veinte.", mine: false },
    { at: 10.48, text: "Ya, ¿por cuánto?", mine: true },
  ];
  return (
    <AbsoluteFill className="rice-night">
      <Label>Recreación · Chat de bodega</Label>
      <div className="rice-clock">
        23<span>:</span>07
      </div>
      <h2 className="rice-chat-title">
        Última consulta
        <br />
        del día.
      </h2>
      <div className="rice-thread">
        {messages.map(({ at, text, mine }) => {
          const age = f - frameAt(at);
          if (age < 0) return null;
          const v = rise(age, fps);
          return (
            <div
              key={text}
              className={"rice-bubble " + (mine ? "mine" : "theirs")}
              style={{ opacity: v, transform: `translateY(${(1 - v) * 30}px)` }}
            >
              {text}
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
}

function Store() {
  return (
    <AbsoluteFill className="rice-night">
      <Label>Web real · globalnorte.pe</Label>
      <h2 className="rice-chat-title" style={{ top: 255 }}>
        Global Norte
      </h2>
      <div className="rice-phone">
        <DeviceMockup3D
          src={asset("home.webp")}
          alt="Portada móvil de Global Norte"
          width={606}
          scroll={false}
        />
      </div>
    </AbsoluteFill>
  );
}

function Catalog() {
  const f = useCurrentFrame(),
    { fps } = useVideoConfig();
  const t = f / fps;
  const zoom = interpolate(t, [1.6, 3.0], [0, 1], motionEasing);
  const tapped = t >= 7.35;
  const press = interpolate(t, [5.65, 7.35], [0, 1], motionEasing);
  return (
    <AbsoluteFill className="rice-paper">
      <Label>Ficha de producto · Global Norte</Label>
      <h2 className="rice-heading">{tapped ? "Por saco." : "Por unidad."}</h2>
      <div className="rice-window">
        <div
          style={{
            transformOrigin: "50% 65%",
            transform: `scale(${1 + zoom * 0.32}) translateY(${-62 * zoom}px)`,
          }}
        >
          <Img
            src={asset(tapped ? "saco.webp" : "unidad.webp")}
            style={{ width: 515, display: "block", margin: "0 auto" }}
          />
        </div>
        {t > 5.65 && t < 8.25 && (
          <div
            className="rice-touch"
            style={{
              left: 375 + press * 115,
              top: 859 - press * 4,
              opacity: tapped ? Math.max(0, 1 - (t - 7.35)) : press,
            }}
          />
        )}
      </div>
    </AbsoluteFill>
  );
}

function Order() {
  const f = useCurrentFrame(),
    { fps } = useVideoConfig();
  const zoom = interpolate(f, [fps * 1.6, fps * 3.6], [1, 1.54], motionEasing);
  return (
    <AbsoluteFill className="rice-paper">
      <Label>Carrito · Global Norte</Label>
      <h2 className="rice-heading">Pedido de prueba</h2>
      <div className="rice-order">
        <Img
          src={asset("carrito.webp")}
          style={{
            width: "100%",
            transformOrigin: "20% 94%",
            transform: `scale(${zoom})`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
}

function Receipt() {
  const f = useCurrentFrame(),
    { fps } = useVideoConfig();
  return (
    <AbsoluteFill className="rice-night">
      <Label>La diferencia</Label>
      <div
        className="rice-receipt"
        style={{
          transform: `rotate(${-3 + Math.sin(f / 52)}deg) translateY(${(1 - rise(f, fps)) * 120}px)`,
        }}
      >
        <small>GLOBAL NORTE</small>
        <h2>Un mismo arroz</h2>
        <hr />
        <div>
          Unitario <b>S/ 4.20</b>
        </div>
        <div>
          Saco <b>S/ 209.00</b>
        </div>
        <hr />
        <p>La presentación cambia el precio.</p>
      </div>
    </AbsoluteFill>
  );
}

function Close() {
  const f = useCurrentFrame(),
    { fps } = useVideoConfig();
  return (
    <AbsoluteFill className="rice-night">
      <Label>Wilo Studio · Catálogos web</Label>
      <Img className="rice-sign" src={asset("firma.webp")} />
      <h2 className="rice-question">
        ¿Vendes por
        <br />
        unidad <em>y</em>
        <br />
        por mayor?
      </h2>
      {f > frameAt(3.7) && (
        <div
          className="rice-cta"
          style={{ opacity: rise(f - frameAt(3.7), fps) }}
        >
          Comenta «catálogo»
        </div>
      )}
      <span className="rice-url">wilostudio.site</span>
    </AbsoluteFill>
  );
}

export const precioFrames = frameAt(cuts[cuts.length - 1]);
export function PrecioDelArroz() {
  const scenes = [Hook, Chat, Store, Catalog, Order, Receipt, Close];
  return (
    <AbsoluteFill className="rice-film">
      <WiloFonts />
      {scenes.map((Scene, i) => (
        <Sequence
          key={Scene.name}
          name={Scene.name}
          from={frameAt(cuts[i])}
          durationInFrames={frameAt(cuts[i + 1]) - frameAt(cuts[i])}
        >
          <Scene />
        </Sequence>
      ))}
      <Audio src={asset("mezcla.m4a")} />
      <KineticCaptions
        src={asset("subtitulos.vtt")}
        className="rice-captions"
      />
    </AbsoluteFill>
  );
}
