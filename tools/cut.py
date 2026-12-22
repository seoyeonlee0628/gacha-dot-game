"""표정 시트 -> 투명 배경 표정 25장. 사용: python cut.py <시트> (결과: ../img)"""
import os, sys
import cv2
import numpy as np
from PIL import Image

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img')
os.makedirs(out, exist_ok=True)
src = np.asarray(Image.open(sys.argv[1]).convert('RGBA'))
im, A = src[..., :3].copy(), src[..., 3]
H, W = im.shape[:2]
print('sheet', W, H)
k = W / 1344
ids = ['hajun', 'yeonu', 'jihun', 'yuhyeon', 'chaeun']
rows = [(52, 200), (201, 339), (340, 478), (479, 617), (618, 756)]
S = 4
sheet = Image.new('RGB', (5 * 300, 5 * 250), (70, 130, 120))
for c, name in enumerate(ids):
    x0, x1 = int(c * W / 5), int((c + 1) * W / 5)
    for r, (a, b) in enumerate(rows):
        cell = im[int(a * k):min(H, int(b * k)), x0:x1].copy()
        h, w = cell.shape[:2]
        al = A[int(a * k):min(H, int(b * k)), x0:x1].copy()
        # 윗줄 캐릭터의 옷자락이 걸친 줄 제거
        for y in range(6):
            if (al[y] > 60).sum() > 110:
                al[:y + 1] = 0
        n, lab, st, _ = cv2.connectedComponentsWithStats((al > 60).astype(np.uint8), connectivity=8)
        body = cv2.dilate((lab == 1 + int(np.argmax(st[1:, 4]))).astype(np.uint8), np.ones((3, 3), np.uint8))
        al = al * body
        # 시트에 붙은 흰 테두리만 깎고(머리카락 끝은 남김) 가장자리 색은 안쪽 색으로 채움
        on = (al > 150).astype(np.uint8)
        deep = cv2.erode(cv2.copyMakeBorder(on, 0, 2, 0, 0, cv2.BORDER_REPLICATE), np.ones((3, 3), np.uint8))[:-2]
        fill = cv2.inpaint(cell, 1 - deep, 3, cv2.INPAINT_TELEA)
        g, gf = cell.astype(int).sum(2) / 3, fill.astype(int).sum(2) / 3
        ring = (on == 1) & (deep == 0)
        white = ring & (g > gf + 14)
        inner = (on == 1) & ~white
        inner = cv2.morphologyEx(inner.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((2, 2), np.uint8)) & on
        rgb = np.where((deep == 1)[..., None], cell, fill).astype(np.uint8)
        big = rgb
        for _ in range(2):   # 2배씩 두 번 키우며 매번 선을 세움
            big = cv2.resize(big, None, fx=2, fy=2, interpolation=cv2.INTER_CUBIC)
            big = cv2.bilateralFilter(big, 5, 16, 2)
            big = cv2.addWeighted(big, 1.6, cv2.GaussianBlur(big, (0, 0), 1.5), -.6, 0)
        m = cv2.resize(inner.astype(np.float32), None, fx=S, fy=S, interpolation=cv2.INTER_LINEAR)
        m = cv2.GaussianBlur(m, (0, 0), 2.7, borderType=cv2.BORDER_REPLICATE)
        m = np.clip((m - .34) / .28, 0, 1)
        res = Image.fromarray(np.dstack([big, (m * 255).astype(np.uint8)]), 'RGBA')
        # 표정이 바뀌어도 자리가 안 튀게 가로폭은 그대로, 아래 정렬
        cv = Image.new('RGBA', (268 * S, 148 * S))
        cv.paste(res, (0, 148 * S - res.height))
        cv.save(os.path.join(out, f'{name}{r}.webp'), quality=90)
        t = cv.resize((300, int(300 * cv.height / cv.width)))
        sheet.paste(t, (c * 300, r * 250 + 60), t)
sheet.save(os.path.join(os.path.dirname(os.path.abspath(__file__)), '_check.png'))
print('ok')
