"""An A / B picture sheet of the suburb snack looks for Mark to pick from. head() cuts the round head off the
gummy worm drawing (PixelLab always adds arms and legs); worm() shows it with its slithering striped body.
  python looks_sheet.py out.png"""
import sys,os; sys.path.insert(0,'/home/user/SuperDude-Rescue-/tools/art/pl3d'); os.environ.setdefault('PL_STATE','/home/user/SuperDude-Rescue-/tools/art/pl3d/state_snacks.json')
import snacks_pb as N
from PIL import Image, ImageDraw, ImageFont
Z='/home/user/SuperDude-Rescue-/tools/art/pl3d/zips/pc_snack_%s_%s.zip'
K=[('chipbit','GINGERBREAD MAN'),('donut','DONUT'),('cupcake','CUPCAKE'),('frosting','GUMMY WORM (slithers)'),('golemite','GINGERBREAD GOLEM')]
def head(im):                # the round head only (no arms, no legs): a circle fitted to the top of the drawing
    b=im.getbbox(); px=im.load(); best=(0,0,0)
    for y in range(b[1],b[1]+int((b[3]-b[1])*0.5)):
        xs=[x for x in range(b[0],b[2]) if px[x,y][3]>90]
        if xs and xs[-1]-xs[0]>best[0]: best=(xs[-1]-xs[0],xs[0],y)
    r=(best[0]+1)/2; cx=best[1]+r-0.5; cy=b[1]+r-0.5; o=im.copy(); q=o.load()
    for y in range(im.height):
        for x in range(im.width):
            dd=((x-cx)**2+(y-cy)**2)**0.5
            if dd>r+0.6: q[x,y]=(0,0,0,0)
            elif dd>r-0.7 and q[x,y][3]>90: q[x,y]=(24,8,20,255)
    return o
SEG=[(255,122,74),(255,180,58),(242,224,106),(90,208,122),(74,168,240)]
def worm(h,j):               # the head with its slithering striped body behind it (as the game draws it)
    W2,H2=64,46; c=Image.new('RGBA',(W2,H2)); d=ImageDraw.Draw(c); import math
    h=h.crop(h.getbbox()); path=[]
    for n in range(8,0,-1):
        t=n
        if j==0: x,y=32+math.sin(n*0.9)*7,40-h.height/2-n*2.2
        elif j==1: x,y=40-n*4.6,40-h.height/2+4-n*1.2+math.sin(n*0.9)*3
        elif j==2: x,y=44-n*5.2,40-h.height/2+5+math.sin(n*0.95)*3.5
        else: x,y=32+math.sin(n*0.9)*7,40-h.height/2+n*1.6
        r=max(4,h.width*0.36*(1-n*0.05)); path.append((n,x,y,r))
    def seg(n,x,y,r):
        k=SEG[(n-1)%5]; d.ellipse([x-r-1,y-r-1,x+r+1,y+r+1],fill=(24,8,20,255)); d.ellipse([x-r,y-r,x+r,y+r],fill=k+(255,)); d.ellipse([x-r*0.6,y-r*0.7,x-r*0.1,y-r*0.25],fill=tuple(min(255,v+70) for v in k)+(255,)); d.point([(x+2,y),(x-2,y+2),(x+1,y+3)],fill=(255,255,255,255))
    hx={0:32,1:42,2:46,3:32}[j]-h.width//2; hy=41-h.height
    if j==3: c.alpha_composite(h,(hx,max(0,hy-4)))
    for q in (path if j!=3 else path[::-1]): seg(*q)
    if j!=3: c.alpha_composite(h,(hx,hy))
    return c
F=lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',s)
D=['south','south-east','east','north']; cell=216; W=70+2*(4*cell+30); H=60+5*(cell+40)
c=Image.new('RGBA',(W,H),(38,46,72,255)); d=ImageDraw.Draw(c)
for v in (0,1): d.text((70+v*(4*cell+30)+2*cell,12),'AB'[v],font=F(40),fill=(255,214,90),anchor='ma')
for i,(k,n) in enumerate(K):
    y=60+i*(cell+40); d.text((12,y+4),n,font=F(20),fill=(255,255,255))
    for v in (0,1):
        r=N.rotations(Z%(k,'AB'[v]))
        if k=='frosting': r={q:worm(head(r[q]),j) for j,q in enumerate(D)}
        m=max(max(x.getbbox()[3]-x.getbbox()[1],x.getbbox()[2]-x.getbbox()[0]) for x in r.values()); sc=max(1,(cell-10)//m)
        if k=='frosting': sc=3
        for j,q in enumerate(D):
            im=r[q].crop(r[q].getbbox()); im=im.resize((im.width*sc,im.height*sc),Image.NEAREST); c.alpha_composite(im,(70+v*(4*cell+30)+j*cell+(cell-im.width)//2,y+30+cell-im.height))
c.convert('RGB').save(sys.argv[1]); print(c.size)
