"""서비스 컷 복사(가로 최대 1920). 사용: python cg.py <폴더>"""
import os, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__))
# 윈도우 긴 경로 대응
D = '\\\\?\\' + os.path.normpath(sys.argv[1]) if os.name == 'nt' else sys.argv[1]
F = {'chaeun': 'image-3f32', 'hajun': 'image-5a80', 'yeonu': 'image-7e1c', 'jihun': 'image-b459', 'yuhyeon': 'image-bb02'}
for n, p in F.items():
    f = next(x for x in os.listdir(D) if x.startswith(p) and x.endswith('.webp'))
    im = Image.open(os.path.join(D, f)).convert('RGB')
    print(n, im.size)
    im.thumbnail((1920, 1920))
    im.save(os.path.join(here, '..', 'img', f'cg_{n}.webp'), quality=88)
