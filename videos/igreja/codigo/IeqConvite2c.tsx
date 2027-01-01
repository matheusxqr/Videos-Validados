import React from "react";
import { AbsoluteFill, Img, interpolate } from "remotion";
import { BK, BLUE, Big, C, Col, DARK, Draw, F, INOUT, LIGHT, OUT, PUR, Pop, QUAD, QuadBar, RED, SOFT, Scene, SymTile, YEL, cl, ease, img, lin } from "./IeqConvite2a";
import { HEART, Stage, Word } from "./IeqConvite2b"; 

// Quadrangular v2 — cenas desenhadas 7 a 14 (multidão, "um lugar para", restauração/cura/libertação, lares,⁠​​​‌​‌‌​‌‌‌‌​‌‌​‌‌‌‌‌‌​‌‌​​‌​‌‌​⁠
// famílias/casais/jovens/adultos, recomeçar, lupa, conversa no celular). 

const Person: React.FC<{ x: number; y: number; s: number; c: string }> = ({ x, y, s, c }) => ( 
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx={0} cy={-18} r={13} fill={c} />
    <path d="M-24 22 C-24 2 -12 -4 0 -4 C12 -4 24 2 24 22 Z" fill={c} />
  </g>
);
// 7 · "apenas mais um": na multidão, uma pessoa acende 
const Grid: React.FC<{ t: number }> = ({ t }) => { 
  const hi = ease(t, 35.05, 0.45); 
  const cols = 6; 
  return (
    <svg width={1080} height={860} viewBox="0 0 1080 860" style={{ position: "absolute", left: 0, top: 220 }}>
      {Array.from({ length: 30 }).map((_, k) => { 
        const i = k % cols; 
        const j = Math.floor(k / cols);
        const special = i === 2 && j === 2; 
        const e = ease(t, 34.88 + (i + j) * 0.03, 0.3); 
        return <Person key={k} x={115 + i * 170} y={110 + j * 160 + (1 - e) * 60} s={(special ? 2.1 + 1.2 * hi : 2.1) * e} c={special && hi > 0.3 ? YEL : "#3A3B40"} />; 
      })} 
    </svg>
  ); 
}; 
const BOOK = "M24 12 C19 8 11 8 6 10 V38 C11 36 19 36 24 40 C29 36 37 36 42 38 V10 C37 8 29 8 24 12 Z M24 12 V40";
const FLAME = "M24 42 C15 42 10 36 10 29 C10 21 17 17 18 9 C23 13 25 18 24 23 C27 21 29 18 29 15 C35 20 38 25 38 30 C38 37 32 42 24 42 Z"; 
const DOVE = "M6 26 C12 22 18 22 22 24 L30 12 C33 18 33 22 30 26 L42 22 C40 30 32 36 22 36 C15 36 10 32 6 26 Z"; 
const Beat: React.FC<{ t: number; a: number; b: number; bg: string; first?: boolean; children: React.ReactNode }> = ({ t, a, b, bg, first, children }) => {
  if (t < a || t >= b) return null;
  const e = first ? 1 : INOUT(lin(t, a, a + 0.3)); 
  return <AbsoluteFill style={{ background: bg, clipPath: `circle(${(e * 130).toFixed(1)}% at 50% 40%)` }}>{children}</AbsoluteFill>;
}; 
const IconDisc: React.FC<{ t: number; at: number; children: React.ReactNode }> = ({ t, at, children }) => ( 
  <Pop t={t} at={at} d={0.35}>
    <div style={{ width: 460, height: 460, borderRadius: 230, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 30px 70px rgba(0,0,0,0.25)" }}>
      <svg width={300} height={300} viewBox="0 0 48 48" style={{ overflow: "visible" }}>
        {children}
      </svg>
    </div>
  </Pop>
);
export const M78: React.FC<{ t: number }> = ({ t }) => {
  const dh = (1 - INOUT(lin(t, 36.66, 36.96))) * 50;
  return ( 
    <Scene t={t} a={34.85} b={44.15} bg={BK} tin="doorsV" tout="up" cam={[1.0, 1.0, 0, 0]}>
      {t < 36.96 ? (
        <AbsoluteFill style={{ transform: `scale(${(1 + 0.05 * lin(t, 34.85, 36.66)).toFixed(4)})` }}>
          <Grid t={t} />
          <Col top={1150} gap={14}>
            <Big t={t} at={35.05} size={56} color="#FFFFFF" cond={false} spacing="0.16em">Apenas</Big>
            <Big t={t} at={35.5} size={150} color="#FFFFFF" bg={RED}>Mais um</Big>
          </Col>
        </AbsoluteFill>
      ) : null} 
      {/* 8 · "é um lugar para": uma batida por item, cada uma na cor de um quadrante do símbolo */} 
      {t >= 36.66 ? (
        <AbsoluteFill style={{ clipPath: `inset(${dh.toFixed(2)}% 0% ${dh.toFixed(2)}% 0%)`, transform: `scale(${(1.0 + 0.06 * lin(t, 36.66, 44.15)).toFixed(4)})` }}>
          <Beat t={t} a={36.66} b={39.45} bg={RED} first>
            <Col top={440} gap={40}>
              <Big t={t} at={36.7} size={56} color="#FFFFFF" cond={false} spacing="0.18em">É um lugar para</Big>
              <IconDisc t={t} at={37.0}>
                <Draw d={BOOK} p={lin(t, 37.1, 37.8)} stroke={RED} w={3} />
              </IconDisc>
              <Big t={t} at={37.4} size={80} color="#FFFFFF">Ouvir a</Big>
              <Big t={t} at={37.95} size={170} color={RED} bg="#FFFFFF">Palavra</Big>
            </Col>
          </Beat>
          <Beat t={t} a={39.45} b={41.5} bg={YEL}>
            <Col top={440} gap={40}>
              <Big t={t} at={39.45} size={56} color={BK} cond={false} spacing="0.18em">É um lugar para</Big>
              <IconDisc t={t} at={39.5}>
                <g transform={`translate(24 42) scale(${interpolate(t, [39.55, 40.1], [0.2, 1], { ...cl, easing: SOFT }).toFixed(3)}) translate(-24 -42)`}>
                  <path d={FLAME} fill={YEL} stroke={BK} strokeWidth={2.2} strokeLinejoin="round" />
                </g>
              </IconDisc>
              <Big t={t} at={39.6} size={80} color={BK}>Fortalecer a</Big>
              <Big t={t} at={40.3} size={170} color="#FFFFFF" bg={BK}>Fé</Big>
            </Col>
          </Beat>
          <Beat t={t} a={41.5} b={42.9} bg={BLUE}>
            <Col top={440} gap={40}>
              <Big t={t} at={41.5} size={56} color="#FFFFFF" cond={false} spacing="0.18em">É um lugar para</Big>
              <IconDisc t={t} at={41.52}>
                {[-14, 0, 14].map((dx, i) => { 
                  const e = ease(t, 41.55 + Math.abs(dx) * 0.012, 0.35); 
                  return ( 
                    <g key={i} transform={`translate(${(24 + dx * (2 - e)).toFixed(2)} 28)`} opacity={e}>
                      <circle cx={0} cy={-9} r={5} fill={BLUE} />
                      <path d="M-9 12 C-9 3 -5 0 0 0 C5 0 9 3 9 12 Z" fill={BLUE} />
                    </g>
                  ); 
                })}
              </IconDisc>
              <Big t={t} at={41.55} size={80} color="#FFFFFF">Viver em</Big>
              <Big t={t} at={41.62} size={150} color={BLUE} bg="#FFFFFF">Comunhão</Big>
            </Col>
          </Beat>
          <Beat t={t} a={42.9} b={44.15} bg={PUR}>
            <Col top={440} gap={40}>
              <Big t={t} at={42.9} size={56} color="#FFFFFF" cond={false} spacing="0.18em">É um lugar para</Big>
              <IconDisc t={t} at={42.92}>
                <g transform={`translate(${((1 - ease(t, 42.95, 0.5)) * -30).toFixed(2)} ${((1 - ease(t, 42.95, 0.5)) * 14).toFixed(2)})`}>
                  <path d={DOVE} fill={PUR} />
                </g>
              </IconDisc>
              <Big t={t} at={42.95} size={80} color="#FFFFFF">Buscar a sua</Big>
              <Big t={t} at={43.12} size={150} color={PUR} bg="#FFFFFF">Presença</Big>
            </Col>
          </Beat>
        </AbsoluteFill>
      ) : null} 
    </Scene>
  ); 
};

// 9 · restauração (as 4 peças se juntam), cura (pulso no coração), libertação (a corrente quebra) + 10 · cultos nos lares 
const LINK = (x: number) => `M${x - 70} 0 a70 46 0 1 0 140 0 a70 46 0 1 0 -140 0`; 
export const M910: React.FC<{ t: number }> = ({ t }) => { 
  const brk = ease(t, 50.6, 0.5); 
  const ecg = lin(t, 49.45, 50.2); 
  return ( 
    <Scene t={t} a={47.8} b={54.9} bg={DARK} tin="none" tout="left" cam={[1.0, 1.0, 0, 0]}>
      {t < 52.2 ? (
        <AbsoluteFill style={{ transform: `scale(${(1 + 0.05 * lin(t, 47.8, 51.85)).toFixed(4)})` }}>
          <Stage t={t} a={47.8} b={49.4}>
            <div style={{ position: "absolute", left: 300, top: 160 }}>
              {QUAD.map((c, i) => { 
                const e = interpolate(t, [47.9 + i * 0.08, 48.5 + i * 0.08], [0, 1], { ...cl, easing: OUT }); 
                const fx = [-380, 420, -420, 380][i];
                const fy = [-300, -260, 340, 300][i];
                const rot = [-60, 45, 70, -35][i]; 
                return <div key={i} style={{ position: "absolute", left: (i % 2) * 245, top: Math.floor(i / 2) * 245, width: 235, height: 235, borderRadius: 18, background: c, transform: `translate(${((1 - e) * fx).toFixed(1)}px, ${((1 - e) * fy).toFixed(1)}px) rotate(${((1 - e) * rot).toFixed(1)}deg)` }} />;
              })} 
            </div>
          </Stage>
          <Stage t={t} a={49.4} b={50.4}>
            <svg width={1080} height={860} viewBox="0 0 1080 860">
              <path d={HEART} transform="translate(0 40)" fill="none" stroke="#FFFFFF" strokeWidth={16} opacity={0.9} />
              <Draw d="M120 470 H380 L430 380 L490 600 L560 300 L610 470 H960" p={ecg} stroke={BLUE} w={18} />
            </svg>
          </Stage>
          <Stage t={t} a={50.4} b={52.2}>
            <svg width={1080} height={860} viewBox="0 0 1080 860">
              <g transform="translate(540 430) scale(1.5)" fill="none" strokeWidth={24} strokeLinecap="round">
                <path d={LINK(-150)} stroke="#FFFFFF" transform={`translate(${(-brk * 60).toFixed(1)} ${(brk * 30).toFixed(1)}) rotate(${(-brk * 14).toFixed(1)})`} />
                <path d={LINK(150)} stroke="#FFFFFF" transform={`translate(${(brk * 60).toFixed(1)} ${(brk * 30).toFixed(1)}) rotate(${(brk * 14).toFixed(1)})`} />
                <path d="M-70 0 a70 46 0 0 1 70 -46" stroke={YEL} transform={`translate(${(-brk * 70).toFixed(1)} ${(-brk * 60).toFixed(1)}) rotate(${(-brk * 30).toFixed(1)})`} />
                <path d="M70 0 a70 46 0 0 1 -70 46" stroke={YEL} transform={`translate(${(brk * 70).toFixed(1)} ${(brk * 60).toFixed(1)}) rotate(${(-brk * 30).toFixed(1)})`} />
                <path d="M-70 0 a70 46 0 0 0 70 46" stroke={YEL} opacity={1 - brk} />
                <path d="M70 0 a70 46 0 0 0 -70 -46" stroke={YEL} opacity={1 - brk} />
              </g>
            </svg>
          </Stage>
          <Word t={t} a={47.82} b={49.4} text="Restauração" bg={RED} size={140} />
          <Word t={t} a={49.4} b={50.4} text="Cura" bg={BLUE} size={190} />
          <Word t={t} a={50.4} b={52.2} text="Libertação" bg={PUR} size={150} />
        </AbsoluteFill>
      ) : null} 
      {t >= 51.85 ? (
        // 10 · cultos nos lares: cai a tela azul, a casa se desenha e as janelas acendem uma a uma
        <AbsoluteFill style={{ background: BLUE, transform: `translateY(${((1 - INOUT(lin(t, 51.85, 52.17))) * -1920).toFixed(0)}px)` }}>
          <AbsoluteFill style={{ transform: `scale(${(0.96 + 0.08 * lin(t, 51.85, 54.9)).toFixed(4)})`, transformOrigin: "50% 45%" }}>
            <svg width={1080} height={760} viewBox="0 0 1080 760" style={{ position: "absolute", left: 0, top: 200 }}>
              <Draw d="M240 340 L540 110 L840 340" p={lin(t, 52.0, 52.4)} stroke="#FFFFFF" w={20} />
              <Draw d="M300 300 V680 H780 V300" p={lin(t, 52.1, 52.5)} stroke="#FFFFFF" w={20} />
              {[[380, 380], [580, 380], [380, 520], [580, 520]].map(([x, y], i) => (
                <rect key={i} x={x} y={y} width={120} height={100} rx={10} fill={YEL} stroke="#FFFFFF" strokeWidth={10} opacity={lin(t, 52.5 + i * 0.22, 52.62 + i * 0.22)} />
              ))}
            </svg>
            <Col top={1000} gap={16}>
              <Big t={t} at={52.4} size={54} color="#FFFFFF" cond={false} spacing="0.16em">Também realizamos</Big>
              <Big t={t} at={53.15} size={170} color="#FFFFFF">Cultos</Big>
              <Big t={t} at={53.9} size={120} color={BK} bg={YEL}>Nos lares</Big>
            </Col>
          </AbsoluteFill>
        </AbsoluteFill>
      ) : null} 
    </Scene>
  );
}; 

// 11 · famílias, casais, jovens, adultos: ícone e palavra trocam no mesmo lugar, cada um numa cor 
const WORDS: { a: number; b: number; w: string; c: string; icon: (fg: string) => React.ReactNode }[] = [
  { a: 57.35, b: 58.3, w: "Famílias", c: RED, icon: (fg) => [-13, 13, 0].map((dx, i) => <Person key={i} x={24 + dx} y={i === 2 ? 30 : 26} s={i === 2 ? 0.5 : 0.38} c={fg} />) }, 
  { 
    a: 58.3, b: 59.15, w: "Casais", c: YEL, icon: (fg) => ( 
      <g fill="none" strokeWidth={3.6} stroke={fg}>
        <circle cx={18.5} cy={26} r={10} />
        <circle cx={29.5} cy={26} r={10} />
      </g>
    ), 
  },
  { a: 59.15, b: 59.85, w: "Jovens", c: BLUE, icon: (fg) => <path d="M27 4 L12 27 H23 L19 44 L36 19 H25 Z" fill={fg} /> }, 
  { a: 59.85, b: 60.3, w: "Adultos", c: PUR, icon: (fg) => <Person x={24} y={28} s={0.62} c={fg} /> }, 
];
export const M11: React.FC<{ t: number }> = ({ t }) => ( 
  <Scene t={t} a={57.35} b={60.3} bg={LIGHT} tin="slide" tout="right" cam={[0.98, 1.06, 0, 0]}>
    <Col top={540} gap={50}>
      <div style={{ position: "relative", width: 380, height: 380 }}>
        {WORDS.map(({ a, b, c, icon }) =>
          t >= a && t < b ? ( 
            <div key={a} style={{ position: "absolute", inset: 0, borderRadius: 190, background: c, display: "flex", alignItems: "center", justifyContent: "center", transform: `scale(${interpolate(t, [a, a + 0.18], [0.6, 1], { ...cl, easing: SOFT }).toFixed(4)})` }}>
              <svg width={240} height={240} viewBox="0 0 48 48">
                {icon(c === YEL ? BK : "#FFFFFF")} 
              </svg>
            </div>
          ) : null, 
        )} 
      </div>
      <div style={{ position: "relative", width: 860, height: 240 }}>
        {WORDS.map(({ a, b, w }) =>
          t >= a && t < b ? ( 
            <div key={w} style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: C, fontWeight: 900, fontSize: 230, lineHeight: 1, color: BK, textTransform: "uppercase", transform: `scale(${interpolate(t, [a, a + 0.14], [1.4, 1], { ...cl, easing: OUT }).toFixed(4)})` }}>{w}</div>
            </div>
          ) : null,
        )} 
      </div>
      <QuadBar w={460} h={14} p={ease(t, 57.4, 2.7)} />
    </Col>
  </Scene>
); 

// 12 · "recomeçar": o sol nasce no horizonte
export const M12: React.FC<{ t: number }> = ({ t }) => {
  const s = interpolate(t, [62.25, 63.2], [0, 1], { ...cl, easing: OUT }); 
  const cy = 640 - 230 * s;
  return ( 
    <Scene t={t} a={62.2} b={63.48} bg={BK} tin="rise" tout="down" cam={[1.0, 1.05, 0, 0]}>
      <svg width={1080} height={900} viewBox="0 0 1080 900" style={{ position: "absolute", left: 0, top: 160 }}>
        <defs>
          <clipPath id="ieq2-hz">
            <rect x={0} y={0} width={1080} height={640} />
          </clipPath>
        </defs>
        <g clipPath="url(#ieq2-hz)">
          {Array.from({ length: 9 }).map((_, i) => { 
            const an = Math.PI + (i / 8) * Math.PI;
            return <line key={i} x1={540 + Math.cos(an) * 250} y1={cy + Math.sin(an) * 250} x2={540 + Math.cos(an) * (250 + 120 * s)} y2={cy + Math.sin(an) * (250 + 120 * s)} stroke={YEL} strokeWidth={14} strokeLinecap="round" opacity={s} />;
          })}
          <circle cx={540} cy={860 - 450 * s} r={210} fill={YEL} />
        </g>
        <Draw d="M90 640 H990" p={lin(t, 62.2, 62.5)} stroke="#FFFFFF" w={12} />
      </svg>
      <Col top={1080} gap={16}>
        <Big t={t} at={62.25} size={170} color={BK} bg={YEL}>Recomeçar</Big>
      </Col>
    </Scene>
  );
}; 

// 13 · "talvez você esteja procurando exatamente isso": a lupa procura e encontra a igreja
export const M13: React.FC<{ t: number }> = ({ t }) => { 
  const found = ease(t, 68.25, 0.45); 
  const x = interpolate(t, [66.7, 67.6, 68.25], [-260, 240, 0], { ...cl, easing: INOUT });
  const y = interpolate(t, [66.7, 67.6, 68.25], [-60, 80, 0], { ...cl, easing: INOUT }); 
  return ( 
    <Scene t={t} a={66.63} b={69.85} bg={PUR} tin="iris" tout="up" cam={[0.98, 1.05, 0, 0]}>
      <svg width={1080} height={900} viewBox="0 0 1080 900" style={{ position: "absolute", left: 0, top: 250 }}>
        {Array.from({ length: 42 }).map((_, k) => ( 
          <circle key={k} cx={120 + (k % 7) * 140} cy={80 + Math.floor(k / 7) * 140} r={10} fill="#FFFFFF" opacity={0.18} />
        ))} 
      </svg>
      <div style={{ position: "absolute", left: 330 + x, top: 480 + y, width: 420, height: 420 }}>
        <div style={{ position: "absolute", inset: 0, borderRadius: 210, border: "26px solid #FFFFFF", background: `rgba(255,255,255,${(0.12 + 0.88 * found).toFixed(3)})`, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
          <div style={{ transform: `scale(${found.toFixed(4)})` }}>
            <Img src={img("sim-quadrado.png")} style={{ width: 250 }} />
          </div>
        </div>
        <div style={{ position: "absolute", left: 360, top: 360, width: 210, height: 46, borderRadius: 23, background: "#FFFFFF", transform: "rotate(45deg)", transformOrigin: "0% 50%" }} />
      </div>
      <Col top={1230} gap={18}>
        <Big t={t} at={66.78} size={38} color="#FFFFFF" cond={false} spacing="0.08em">Talvez você esteja procurando</Big>
        <Big t={t} at={68.25} size={116} color={BK} bg={YEL}>Exatamente isso</Big>
      </Col>
    </Scene>
  );
}; 

// 14 · "queremos te conhecer, entender sua história": a conversa no celular 
const Bubble: React.FC<{ t: number; at: number; right?: boolean; c: string; fg: string; children: string }> = ({ t, at, right, c, fg, children }) => {
  const e = interpolate(t, [at, at + 0.35], [0, 1], { ...cl, easing: SOFT }); 
  return ( 
    <div style={{ alignSelf: right ? "flex-end" : "flex-start", maxWidth: 520, background: c, color: fg, fontFamily: C, fontWeight: 800, fontSize: 64, lineHeight: 1.05, textTransform: "uppercase", padding: "20px 30px 24px", borderRadius: 30, borderBottomRightRadius: right ? 6 : 30, borderBottomLeftRadius: right ? 30 : 6, opacity: t >= at ? Math.min(1, e * 2) : 0, transform: `scale(${(0.6 + 0.4 * e).toFixed(4)})`, transformOrigin: right ? "100% 100%" : "0% 100%", boxShadow: "0 12px 30px rgba(0,0,0,0.25)" }}>
      {children} 
    </div>
  ); 
}; 
export const M14: React.FC<{ t: number }> = ({ t }) => { 
  const ph = interpolate(t, [78.1, 78.5], [0, 1], { ...cl, easing: OUT });
  return ( 
    <Scene t={t} a={78.08} b={80.95} bg={BLUE} tin="zoom" tout="zoomThru" cam={[1.0, 1.05, 0, -20]}>
      <div style={{ position: "absolute", left: 200, top: 250, width: 680, height: 1300, borderRadius: 80, background: BK, padding: 24, boxSizing: "border-box", boxShadow: "0 50px 120px rgba(0,0,0,0.45)", transform: `translateY(${((1 - ph) * 1500).toFixed(0)}px) rotate(${((1 - ph) * 8).toFixed(2)}deg)` }}>
        <div style={{ width: "100%", height: "100%", borderRadius: 60, background: LIGHT, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 20, padding: "50px 34px 26px", background: "#FFFFFF", borderBottom: "2px solid #E2E2DE" }}>
            <SymTile s={90} />
            <div style={{ fontFamily: F, fontWeight: 800, fontSize: 30, color: BK, lineHeight: 1.15 }}>
              Quadrangular
              <br />
              São João del-Rei
            </div>
          </div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30, padding: "0 30px" }}>
            <Bubble t={t} at={78.55} c={RED} fg="#FFFFFF" right>
              Queremos te conhecer
            </Bubble>
            <Bubble t={t} at={79.45} c="#FFFFFF" fg={BK}>
              Entender sua história
            </Bubble>
          </div>
          <div style={{ padding: "0 30px 40px" }}>
            <QuadBar w={584} h={12} p={ease(t, 78.6, 1.5)} />
          </div>
        </div>
      </div>
    </Scene>
  ); 
};
