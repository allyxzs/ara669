#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif do ARA 669 (PIL, offline).

A cena é a caixa de sugestões de madeira: tábuas, fenda, plaquinha de
latão e bilhetes de papel espetados com carimbo de urgência.
"""
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
ASSETS = os.path.join(ROOT, "assets")
W, H = 960, 620


def fonte(tam, negrito=False):
    nomes = [
        "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf" if negrito
        else "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if negrito
        else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
    ]
    for n in nomes:
        if os.path.exists(n):
            return ImageFont.truetype(n, tam)
    return ImageFont.load_default()


BILHETES = [
    ("Diego · pesquisa NPS", "20/100 → 1.00/5 · sem resposta", "“Nunca mais compro aqui…”", 100, (163, 51, 39)),
    ("Roberto · Google", "1/5 → 1.00/5 · sem resposta", "“Péssimo, descaso total…”", 100, (163, 51, 39)),
    ("Paula · Booking", "4/10 → 2.00/5 · sem resposta", "“Barulho a noite toda…”", 64, (176, 122, 30)),
    ("Seu Jorge · Mercado Livre", "3/5 → 3.00/5 · sem resposta", "“Entrega demorou.”", 41, (176, 122, 30)),
]


def cena(visiveis=4):
    img = Image.new("RGB", (W, H), (217, 201, 168))
    d = ImageDraw.Draw(img, "RGBA")
    for y in range(0, H, 48):
        d.line([0, y, W, y], fill=(203, 183, 140), width=3)
    # caixa de madeira
    d.rounded_rectangle([110, 40, 850, 560], 14, fill=(138, 90, 51),
                        outline=(91, 58, 34), width=10)
    for y in range(96, 556, 56):
        d.line([122, y, 838, y], fill=(111, 69, 37), width=3)
    for x in range(160, 840, 90):  # veios
        d.line([x, 52, x - 14, 548], fill=(120, 76, 42, 90), width=2)
    # fenda
    d.rounded_rectangle([330, 66, 630, 88], 11, fill=(46, 28, 14))
    # plaquinha de latão
    d.rounded_rectangle([250, 104, 710, 196], 10, fill=(201, 162, 39),
                        outline=(138, 106, 16), width=4)
    d.text((W // 2, 136), "PONTE DE REVIEWS", font=fonte(34, True),
           fill=(61, 44, 5), anchor="mm")
    d.text((W // 2, 170), "todas as plataformas numa caixa única",
           font=fonte(18), fill=(61, 44, 5), anchor="mm")
    # bilhetes espetados
    for i, (quem, meta, texto, urg, cor) in enumerate(BILHETES[:visiveis]):
        y = 224 + i * 80
        x = 170 + (12 if i % 2 else -8)
        d.rounded_rectangle([x, y, x + 620, y + 68], 4, fill=(255, 250, 240),
                            outline=(203, 178, 127), width=2)
        d.ellipse([x + 300, y - 9, x + 320, y + 11], fill=(163, 51, 39),
                  outline=(110, 30, 22), width=2)  # percevejo
        d.text((x + 18, y + 10), quem, font=fonte(20, True), fill=(61, 42, 24))
        d.text((x + 18, y + 38), f"{meta}  {texto}", font=fonte(16),
               fill=(122, 92, 62))
        # carimbo
        d.rounded_rectangle([x + 478, y + 12, x + 602, y + 52], 7,
                            outline=cor, width=4)
        d.text((x + 540, y + 32), f"URG. {urg}", font=fonte(19, True),
               fill=cor, anchor="mm")
    d.text((W // 2, 592), "ARA 669 · 127.0.0.1:6690 · escalas normalizadas",
           font=fonte(17), fill=(107, 78, 46), anchor="mm")
    return img


def main():
    os.makedirs(ASSETS, exist_ok=True)
    cena().save(os.path.join(ASSETS, "print.png"))
    quadros = [cena(v) for v in (0, 1, 2, 3, 4, 4)]
    quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=460, loop=0)
    print("assets gerados: print.png, demo.gif")


if __name__ == "__main__":
    main()
