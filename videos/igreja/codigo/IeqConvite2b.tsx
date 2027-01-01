import React from "react";
import { Easing, Img, interpolate } from "remotion";
import { BK, Big, C, Col, DARK, Draw, GREY, INOUT, LIGHT, OUT, PUR, Pop, QuadBar, RED, SOFT, Scene, SymbolBuild, YEL, cl, ease, img, lin } from "./IeqConvite2a";

// Quadrangular v2 — cenas desenhadas 1 a 6 (abertura, oração, problema, convite, igreja, cuidado).⁠​​​‌​‌‌​‌‌‌‌​‌‌​‌‌‌‌‌‌​‌‌​​‌​‌‌​⁠ 

// 1 · abertura: o símbolo se monta, "Você que mora em / São João del-Rei"
export const M1: React.FC<{ t: number }> = ({ t }) => ( 
  <Scene t={t} a={0} b={2.42} bg={BK} tin="none" tout="zoomThru" cam={[1.0, 1.08, 0, -20]}>
    <Col top={430} gap={30}>
      <div style={{ background: "#FFFFFF", padding: 26, borderRadius: 26, boxShadow: "0 30px 80px rgba(0,0,0,0.5)", transform: `scale(${interpolate(t, [0, 0.5], [0.7, 1], { ...cl, easing: OUT }).toFixed(4)})`, opacity: lin(t, 0, 0.12) }}>
        <SymbolBuild t={t} at={0.0} s={330} />
      </div>
      <div style={{ height: 14 }} />
      <Big t={t} at={0.16} size={46} color="#FFFFFF" cond={false} spacing="0.16em">Você que mora em</Big>
      <Big t={t} at={0.95} size={176} color="#FFFFFF">São João</Big>
      <Big t={t} at={1.3} size={130} color="#FFFFFF" bg={RED}>del-Rei</Big>
    </Col>
  </Scene>
); 

// 2 · "que precisa de oração?" — mãos em oração se desenhando, raios de luz
// mão esquerda (palma de lado, dedos para cima) e punho da manga; a direita é o espelho 
const HAND_L = "M23.4 3.5 C21.6 3.5 20.4 5.2 20 7.4 L17.6 21.5 C17.2 23.6 16.2 25.2 14.6 26.8 L10.5 31 L14.5 38 L19.5 34.5 C22 32.8 23.4 30.6 23.4 27.5 Z"; 
const THUMB_L = "M18.6 21 C17.4 18.6 15.4 18.8 15.2 20.8 C15 22.6 16.2 24.6 17.2 25.6"; 
const CUFF_L = "M9.2 32.6 L15.2 39.6 L12.2 42.4 L6.2 35.4 Z"; 
export const M2: React.FC<{ t: number }> = ({ t }) => {
  const a = 6.18; 
  const p = lin(t, a + 0.1, a + 0.75); 
  const r = ease(t, 6.98, 0.5);
  return ( 
    <Scene t={t} a={a} b={7.87} bg={PUR} tin="push" tout="none" cam={[1.06, 0.98, 0, 0]}>
      <svg width={1080} height={1000} viewBox="0 0 1080 1000" style={{ position: "absolute", left: 0, top: 190 }}>
        <g transform="translate(540 450)">
          {Array.from({ length: 12 }).map((_, i) => { 
            const ang = (i / 12) * Math.PI * 2; 
            const r0 = 280 + 20 * r; 
            const r1 = 280 + 120 * r; 
            return <line key={i} x1={Math.cos(ang) * r0} y1={Math.sin(ang) * r0} x2={Math.cos(ang) * r1} y2={Math.sin(ang) * r1} stroke={YEL} strokeWidth={12} strokeLinecap="round" opacity={r} />; 
          })}
          <g transform="translate(-240 -250) scale(10)">
            {[1, -1].map((m) => ( 
              <g key={m} transform={m === 1 ? undefined : "translate(48 0) scale(-1 1)"}>
                <path d={HAND_L} fill={`rgba(255,255,255,${(0.95 * lin(t, a + 0.45, a + 0.75)).toFixed(3)})`} />
                <Draw d={HAND_L} p={p} stroke="#FFFFFF" w={1.1} />
                <Draw d={THUMB_L} p={lin(t, a + 0.5, a + 0.8)} stroke={PUR} w={0.9} />
                <path d={CUFF_L} fill={YEL} opacity={lin(t, a + 0.55, a + 0.8)} />
              </g>
            ))} 
          </g>
        </g>
      </svg>
      <Col top={1130} gap={16}>
        <Big t={t} at={6.22} size={50} color="#FFFFFF" cond={false} spacing="0.16em">Que precisa de</Big>
        <Big t={t} at={6.98} size={170} color={PUR} bg="#FFFFFF">Oração?</Big>
      </Col>
    </Scene>
  );
};

// palavra grande do problema/da fé: troca no mesmo lugar, sem tremida 
export const Word: React.FC<{ t: number; a: number; b: number; text: string; bg: string; fg?: string; size?: number }> = ({ t, a, b, text, bg, fg = "#FFFFFF", size = 140 }) => {
  if (t < a || t >= b) return null; 
  const s = interpolate(t, [a, a + 0.18], [1.5, 1], { ...cl, easing: OUT }); 
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1250, display: "flex", justifyContent: "center", opacity: lin(t, a, a + 0.06) }}>
      <div style={{ fontFamily: C, fontWeight: 900, fontSize: size, lineHeight: 1, color: fg, background: bg, padding: "6px 34px 12px", borderRadius: 10, textTransform: "uppercase", whiteSpace: "nowrap", transform: `scale(${s.toFixed(4)})`, boxShadow: "0 20px 50px rgba(0,0,0,0.5)" }}>{text}</div>
    </div>
  );
};
export const Stage: React.FC<{ t: number; a: number; b: number; children: React.ReactNode }> = ({ t, a, b, children }) => {
  if (t < a || t >= b) return null; 
  const e = ease(t, a, 0.35);
  return <div style={{ position: "absolute", left: 0, top: 320, width: 1080, height: 860, opacity: e, transform: `scale(${(0.86 + 0.14 * e).toFixed(4)})` }}>{children}</div>; 
}; 

// 3 · o problema em metáforas: casa rachando e a luz apagando, relógio disparado, caminho que desce
export const M3: React.FC<{ t: number }> = ({ t }) => { 
  const crack = lin(t, 9.75, 10.3); 
  const light = 1 - lin(t, 10.1, 10.6); 
  const spin = interpolate(t, [10.8, 12.2], [0, 1080], { ...cl, easing: Easing.out(Easing.cubic) }); 
  const fall = lin(t, 12.35, 13.0);
  return ( 
    <Scene t={t} a={9.58} b={13.35} bg={DARK} tin="doorsH" tout="left" cam={[1.0, 1.06, 0, -30]}>
      <Stage t={t} a={9.58} b={10.75}>
        <svg width={1080} height={860} viewBox="0 0 1080 860">
          <Draw d="M260 400 L540 170 L820 400" p={lin(t, 9.6, 9.95)} stroke="#FFFFFF" w={16} />
          <Draw d="M310 360 V720 H770 V360" p={lin(t, 9.65, 10.0)} stroke="#FFFFFF" w={16} />
          <rect x={480} y={430} width={120} height={120} rx={8} fill={YEL} opacity={light * 0.9} />
          <rect x={480} y={430} width={120} height={120} rx={8} fill="none" stroke="#FFFFFF" strokeWidth={10} />
          <Draw d="M540 180 L515 300 L565 380 L510 470 L560 560 L520 650 L545 720" p={crack} stroke={RED} w={14} />
        </svg>
      </Stage>
      <Stage t={t} a={10.75} b={12.25}>
        <svg width={1080} height={860} viewBox="0 0 1080 860">
          <circle cx={540} cy={430} r={290} fill="none" stroke="#FFFFFF" strokeWidth={16} />
          {Array.from({ length: 12 }).map((_, i) => { 
            const an = (i / 12) * Math.PI * 2;
            return <line key={i} x1={540 + Math.cos(an) * 240} y1={430 + Math.sin(an) * 240} x2={540 + Math.cos(an) * 268} y2={430 + Math.sin(an) * 268} stroke={GREY} strokeWidth={10} strokeLinecap="round" />; 
          })} 
          <line x1={540} y1={430} x2={540} y2={260} stroke={RED} strokeWidth={16} strokeLinecap="round" transform={`rotate(${spin.toFixed(1)} 540 430)`} />
          <line x1={540} y1={430} x2={540} y2={320} stroke="#FFFFFF" strokeWidth={18} strokeLinecap="round" transform={`rotate(${(spin / 12 + 60).toFixed(1)} 540 430)`} />
          <circle cx={540} cy={430} r={18} fill="#FFFFFF" />
        </svg>
      </Stage>
      <Stage t={t} a={12.25} b={13.35}>
        <svg width={1080} height={860} viewBox="0 0 1080 860">
          <Draw d="M140 260 L360 300 L480 420 L600 640 L700 700" p={fall} stroke={RED} w={18} />
          <path d="M660 640 L712 706 L630 716" fill="none" stroke={RED} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" opacity={lin(t, 12.95, 13.05)} />
          <Draw d="M120 760 H960" p={lin(t, 12.25, 12.6)} stroke={GREY} w={10} />
        </svg>
      </Stage>
      <Word t={t} a={9.6} b={10.75} text="Dentro de casa" bg={GREY} size={130} />
      <Word t={t} a={10.75} b={12.25} text="Preocupação" bg={GREY} size={140} />
      <Word t={t} a={12.25} b={13.35} text="Fase difícil" bg={RED} size={150} />
    </Scene>
  ); 
}; 

// 4 · "deixa a gente te fazer um convite": o cartão do convite chega e a aba do envelope abre 
export const M4: React.FC<{ t: number }> = ({ t }) => { 
  const c = interpolate(t, [18.15, 18.6], [0, 1], { ...cl, easing: OUT });
  const flap = interpolate(t, [18.55, 18.9], [0, 180], { ...cl, easing: INOUT }); 
  return ( 
    <Scene t={t} a={18.1} b={20.75} bg={RED} tin="square" tout="right" cam={[0.98, 1.05, 0, 0]}>
      <div style={{ position: "absolute", left: 90, top: 380, width: 900, height: 1040, perspective: 1600, transform: `translateY(${((1 - c) * 900).toFixed(0)}px) rotate(${((1 - c) * -10).toFixed(2)}deg)` }}>
        <div style={{ position: "absolute", inset: 0, background: "#FFFFFF", borderRadius: 30, boxShadow: "0 40px 90px rgba(0,0,0,0.35)", overflow: "hidden" }}>
          <div style={{ position: "absolute", left: 0, right: 0, top: 0 }}>
            <QuadBar w={900} h={18} />
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: 120, display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
            <Pop t={t} at={18.7}>
              <Img src={img("sim-quadrado.png")} style={{ width: 230 }} />
            </Pop>
            <div style={{ height: 10 }} />
            <Big t={t} at={18.2} size={54} color={BK} cond={false} spacing="0.16em">Deixa a gente</Big>
            <Big t={t} at={19.15} size={130} color={BK}>Te fazer</Big>
            <Big t={t} at={19.72} size={150} color="#FFFFFF" bg={RED}>Um convite</Big>
          </div>
        </div>
        <div style={{ position: "absolute", left: 0, top: 0, width: 900, height: 420, transformOrigin: "50% 0%", transform: `rotateX(${flap.toFixed(1)}deg)`, opacity: flap < 90 ? 1 : 0 }}>
          <svg width={900} height={420} viewBox="0 0 900 420">
            <path d="M0 0 H900 L450 400 Z" fill="#EDEDEA" stroke="#D9D9D5" strokeWidth={4} />
          </svg>
        </div>
      </div>
    </Scene>
  );
};

// 5 · "na Quadrangular de São João": o símbolo se monta e o nome se escreve 
export const M5: React.FC<{ t: number }> = ({ t }) => {
  const w = lin(t, 25.35, 25.8); 
  return ( 
    <Scene t={t} a={24.9} b={26.72} bg={LIGHT} tin="zoom" tout="flash" cam={[0.96, 1.05, 0, 0]}>
      <Col top={420} gap={40}>
        <SymbolBuild t={t} at={24.92} s={430} />
        <div style={{ clipPath: `inset(0 ${((1 - w) * 100).toFixed(1)}% 0 0)` }}>
          <Img src={img("logo-texto.png")} style={{ width: 820 }} />
        </div>
        <QuadBar w={560} h={12} p={ease(t, 25.6, 0.5)} />
        <Big t={t} at={25.85} size={92} color={BK}>São João del-Rei</Big>
      </Col>
    </Scene>
  );
};

// 6 · "pessoas cuidam de pessoas": duas mãos seguram um coração
export const HEART = "M540 560 C430 470 330 400 330 300 C330 230 385 185 445 185 C490 185 525 210 540 245 C555 210 590 185 635 185 C695 185 750 230 750 300 C750 400 650 470 540 560 Z";
export const M6: React.FC<{ t: number }> = ({ t }) => { 
  const h = interpolate(t, [29.15, 29.5], [0, 1], { ...cl, easing: SOFT });
  const beat = t > 30.1 && t < 30.5 ? 1 + 0.08 * Math.sin(lin(t, 30.1, 30.5) * Math.PI) : 1; 
  return ( 
    <Scene t={t} a={28.8} b={31.35} bg={YEL} tin="rise" tout="down" cam={[0.97, 1.06, 0, 20]}>
      <svg width={1080} height={900} viewBox="0 0 1080 900" style={{ position: "absolute", left: 0, top: 160 }}>
        <g transform={`translate(540 380) scale(${(h * beat).toFixed(4)}) translate(-540 -380)`}>
          <path d={HEART} fill={RED} />
        </g>
        {/* mãos em concha segurando o coração: palmas cheias, polegares por cima */}
        <g opacity={lin(t, 28.85, 29.1)} transform={`translate(0 ${((1 - ease(t, 28.82, 0.4)) * 200).toFixed(1)})`}>
          <path d="M150 500 C170 650 300 730 470 735 L540 735 L540 660 L470 660 C330 655 240 600 225 470 Z" fill={BK} />
          <path d="M930 500 C910 650 780 730 610 735 L540 735 L540 660 L610 660 C750 655 840 600 855 470 Z" fill={BK} />
          <path d="M150 500 C140 450 160 420 190 425 C215 430 228 450 225 470" fill={BK} />
          <path d="M930 500 C940 450 920 420 890 425 C865 430 852 450 855 470" fill={BK} />
          <path d="M540 662 V735" stroke={YEL} strokeWidth={6} />
        </g>
      </svg>
      <Col top={1020} gap={16}>
        <Big t={t} at={28.88} size={120} color="#FFFFFF" bg={BK}>Pessoas cuidam</Big>
        <Big t={t} at={30.15} size={110} color="#FFFFFF" bg={RED}>de pessoas</Big>
      </Col>
    </Scene>
  ); 
}; 
