#!/usr/bin/env python3
"""Confere um storyboard.json e gera storyboard.md e cues.json na mesma pasta.

uso: python3 storyboard.py caminho/storyboard.json [--so-conferir]
Sai com código 1 se tiver erro. Avisos não bloqueiam.
"""
import json, sys
from pathlib import Path

KIT = set("""anel_pulso bip_pulso bola_estica bola_quique bolha brilho_1 brilho_2 cadeado_abre
cadeado_fecha cartao_1 cartao_2 clique_ui ding_sucesso enviar impacto_revelar mensagem_chega
onda_audio pasta_abre pop_grave pop_suave_1 pop_suave_2 pop_suave_3 risco_traco riser_curto
slide_ui sub_drop swipe_vertical tecla_1 tecla_2 tecla_3 thump_macio tick_1 tick_2 tick_3 tick_4
tique_contador toggle_on whoosh_curto whoosh_grande whoosh_macio whoosh_reverso""".split())
BURACO = 0.8
FAIXA_BAIXO = 1920 * 0.7


def s(x):
    return f"{x:.2f}".replace(".", ",") + " s"


def confere(sb):
    erros, avisos = [], []
    dur = sb.get("duracao_s")
    cenas = sb.get("cenas") or []
    if not dur:
        erros.append("falta duracao_s")
        return erros, avisos
    if not cenas:
        erros.append("nenhuma cena")
        return erros, avisos
    if cenas[0]["inicio"] > 0.05:
        erros.append(f"o vídeo começa vazio até {s(cenas[0]['inicio'])}")
    if abs(cenas[-1]["fim"] - dur) > 0.05:
        erros.append(f"última cena acaba em {s(cenas[-1]['fim'])}, vídeo tem {s(dur)}")
    marcas = []
    for i, c in enumerate(cenas):
        n = f"cena {c.get('id', i + 1)}"
        for k in ("inicio", "fim", "acontece", "transicao"):
            if k not in c:
                erros.append(f"{n}: falta '{k}'")
        if c.get("fim", 0) <= c.get("inicio", 0):
            erros.append(f"{n}: fim antes do início")
        if i and c["inicio"] > cenas[i - 1]["fim"] + 0.001:
            erros.append(f"{n}: buraco de {s(c['inicio'] - cenas[i-1]['fim'])} antes dela")
        d = c["fim"] - c["inicio"]
        if d > 4:
            avisos.append(f"{n}: dura {s(d)}; acima de 3 s pede vários eventos ou divisão")
        if not c.get("eventos"):
            erros.append(f"{n}: sem eventos")
        if not c.get("textos") and not c.get("objetos"):
            erros.append(f"{n}: sem texto nem objeto na tela")
        marcas += [c["inicio"]]
        marcas += [e["t"] for e in c.get("eventos", [])]
        for t in c.get("textos", []):
            marcas += [t.get("entra"), t.get("sai")]
            if t.get("y", 0) > FAIXA_BAIXO:
                avisos.append(f"{n}: texto '{t['texto']}' nos 30% de baixo (interface do Instagram)")
            for k in ("entra", "sai", "animacao"):
                if k not in t:
                    erros.append(f"{n}: texto '{t.get('texto')}' sem '{k}'")
        for o in c.get("objetos", []):
            marcas += [o.get("entra"), o.get("sai")]
            if o.get("tipo") not in ("2D", "3D"):
                erros.append(f"{n}: objeto '{o.get('nome')}' sem tipo 2D ou 3D")
            for k in ("entra", "sai", "movimento", "curva", "saida"):
                if k not in o:
                    erros.append(f"{n}: objeto '{o.get('nome')}' sem '{k}'")
        tr = c.get("transicao") or {}
        if "inicio" in tr:
            marcas.append(tr["inicio"])
    marcas = sorted(m for m in marcas if m is not None)
    for a, b in zip(marcas, marcas[1:]):
        if b - a > BURACO:
            avisos.append(f"nada acontece de {s(a)} a {s(b)} ({s(b - a)}); só passa se a deriva estiver anotada e for intencional")
    if marcas and dur - marcas[-1] > BURACO:
        avisos.append(f"nada acontece de {s(marcas[-1])} até o fim")
    eventos = sorted(e["t"] for c in cenas for e in c.get("eventos", []))
    for f in sb.get("sfx", []):
        t = f.get("t")
        if t is None or t < 0 or t > dur:
            erros.append(f"som em {t} fora do vídeo")
            continue
        if "som" in f and f["som"] not in KIT:
            erros.append(f"som '{f['som']}' em {s(t)} não existe no kit (usa 'som_externo' com descrição)")
        if "som" not in f and "som_externo" not in f:
            erros.append(f"item de sfx em {s(t)} sem 'som' nem 'som_externo'")
        if f.get("tipo") == "impacto":
            if not any(0 <= t - e <= 0.034 for e in eventos):
                antes = [e for e in eventos if 0 < e - t <= 0.1]
                if antes:
                    erros.append(f"impacto em {s(t)} toca antes do evento em {s(antes[0])}")
                else:
                    avisos.append(f"impacto em {s(t)} sem evento 0 a 33 ms antes dele")
    return erros, avisos


def linha_cena(c):
    L = [f"## Cena {c['id']} · {c.get('nome', '')} · {s(c['inicio'])} a {s(c['fim'])}"
         + (" · *proposta, ele não viu*" if c.get("proposto") else ""), ""]
    L.append(f"**Acontece:** {c['acontece']}")
    f = c.get("fala")
    if f and f.get("texto"):
        L.append(f"**Narração ({s(f['inicio'])} a {s(f['fim'])}):** “{f['texto']}”")
    else:
        L.append("**Narração:** nenhuma")
    if c.get("fundo"):
        L.append(f"**Fundo:** {c['fundo']}")
    cam = c.get("camera") or {}
    if cam:
        txt = cam.get("movimento", "parada")
        extra = ", ".join(f"{k} {cam[k]}" for k in ("de", "para", "curva") if cam.get(k))
        if cam.get("fim"):
            txt += f", {s(cam.get('inicio', c['inicio']))} a {s(cam['fim'])}"
        L.append(f"**Câmera:** {txt}" + (f" ({extra})" if extra else ""))
    if c.get("textos"):
        L += ["", "**Texto na tela**", "", "| Texto | Destaque | y | Entra | Animação | Sai | Saída |", "|---|---|---|---|---|---|---|"]
        for t in c["textos"]:
            L.append(f"| {t['texto']} | {'sim' if t.get('destaque') else 'não'} | {t.get('y', '')} | {s(t['entra'])} | {t['animacao']} | {s(t['sai'])} | {t.get('saida', '')} |")
    if c.get("objetos"):
        L += ["", "**Objetos**", "", "| Objeto | 2D/3D | Entra | Movimento | Curva | Blur | Squash | Sai | Saída |", "|---|---|---|---|---|---|---|---|---|"]
        for o in c["objetos"]:
            L.append(f"| {o['nome']} | {o['tipo']} | {s(o['entra'])} | {o['movimento']} | {o['curva']} | {o.get('blur', 'não')} | {o.get('squash', 'não')} | {s(o['sai'])} | {o['saida']} |")
    if c.get("eventos"):
        L += ["", "**Segundo a segundo**", ""]
        for e in sorted(c["eventos"], key=lambda e: e["t"]):
            L.append(f"- {s(e['t'])}: {e['o_que']}")
    tr = c.get("transicao") or {}
    if tr:
        L += ["", f"**Transição de saída:** {tr.get('tipo', '')}"
              + (f", começa em {s(tr['inicio'])}" if "inicio" in tr else "")
              + (f", {int(tr['dur'] * 1000)} ms" if tr.get("dur") else "")
              + (f", curva {tr['curva']}" if tr.get("curva") else "")]
    return L


def gera_md(sb, sfx_por_cena):
    v, m, n = sb.get("visual", {}), sb.get("musica", {}), sb.get("narracao", {})
    L = [f"# Storyboard · {sb.get('titulo', '')}", "",
         f"{sb.get('formato', '1080x1920')}, {sb.get('fps', 60)} fps, {s(sb['duracao_s'])}, {len(sb['cenas'])} cenas, pra {sb.get('publica', '?')}. "
         f"Executar com a skill Motion premium do Matheus e as Dicas 1 a 5.", ""]
    if sb.get("tempos", "estimados") == "estimados":
        L += ["> **Tempos estimados pela fala** (2,5 palavras/s). Depois de gerar a voz, reajusta os tempos mantendo a ordem e as proporções entre eventos de cada cena.", ""]
    L += ["## Visual", ""] + [f"- **{k}:** {val if not isinstance(val, dict) else ', '.join(f'{a} {b}' for a, b in val.items())}" for k, val in v.items()] + [""]
    if m:
        L += ["## Música", ""] + [f"- **{k}:** {val}" for k, val in m.items()] + [""]
    if n:
        L += ["## Narração", "", f"Voz: {n.get('voz', '?')}", "", f"> {n.get('texto', '')}", ""]
    L += ["## Mapa", "", "| # | Cena | Início | Fim | Fala | Transição |", "|---|---|---|---|---|---|"]
    for c in sb["cenas"]:
        L.append(f"| {c['id']} | {c.get('nome', '')} | {s(c['inicio'])} | {s(c['fim'])} | {(c.get('fala') or {}).get('texto', '')} | {(c.get('transicao') or {}).get('tipo', '')} |")
    L.append("")
    for c in sb["cenas"]:
        L += linha_cena(c)
        sons = sfx_por_cena.get(c["id"], [])
        if sons:
            L += ["", "**SFX** (pico do som no instante t)", "", "| t | Som | dB | Pan | Evento |", "|---|---|---|---|---|"]
            for f in sons:
                L.append(f"| {s(f['t'])} | {f.get('som') or 'externo: ' + f.get('som_externo', '')} | {f.get('ganho_db', '')} | {f.get('pan', 0)} | {f.get('evento', '')} |")
        L += ["", "---", ""]
    return "\n".join(L)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    p = Path(sys.argv[1])
    sb = json.loads(p.read_text(encoding="utf-8"))
    erros, avisos = confere(sb)
    for a in avisos:
        print("AVISO:", a)
    for e in erros:
        print("ERRO:", e)
    if erros:
        sys.exit(1)
    if "--so-conferir" in sys.argv:
        print("ok")
        return
    sfx = sorted(sb.get("sfx", []), key=lambda f: f["t"])
    por_cena = {}
    for f in sfx:
        dono = next((c for c in reversed(sb["cenas"]) if c["inicio"] <= f["t"]), sb["cenas"][0])
        por_cena.setdefault(dono["id"], []).append(f)
    (p.parent / "storyboard.md").write_text(gera_md(sb, por_cena), encoding="utf-8")
    cues = [{k: f[k] for k in ("t", "som", "ganho_db", "pan", "evento", "tipo", "material", "intensidade") if k in f} for f in sfx if "som" in f]
    (p.parent / "cues.json").write_text(json.dumps(cues, ensure_ascii=False, indent=1), encoding="utf-8")
    ext = sum(1 for f in sfx if "som" not in f)
    print(f"ok: {len(sb['cenas'])} cenas, {len(cues)} sons no cues.json" + (f", {ext} som externo só no .md" if ext else "") + f", {len(avisos)} avisos")


if __name__ == "__main__":
    main()
