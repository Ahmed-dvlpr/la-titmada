import json, math, random
import numpy as np
from shapely.geometry import Point, LineString, Polygon, MultiPolygon, box
from shapely.ops import unary_union, polylabel
from scipy.spatial import Voronoi
random.seed(7)
W,H=1000,585
def P(x,y): return ((x-20)*1.07+15, (y-60)*0.74+15)
T = {
'alaska':P(75,150),'nwt':P(200,165),'greenland':P(455,110),'alberta':P(165,255),'ontario':P(255,280),
'quebec':P(360,300),'wus':P(160,350),'eus':P(255,395),'cam':P(175,470),
'ven':P(215,560),'peru':P(180,665),'brazil':P(290,640),'arg':P(185,775),
'iceland':P(462,270),'gb':P(430,405),'scan':P(505,330),'neur':P(495,415),'weur':P(440,480),'seur':P(515,465),'ukr':P(585,370),
'naf':P(420,605),'egypt':P(520,545),'eaf':P(540,640),'congo':P(470,680),'saf':P(510,740),'madag':P(590,735),
'ural':P(665,305),'sib':P(740,285),'yak':P(825,205),'irk':P(790,320),'kam':P(870,250),'mong':P(810,380),'japan':P(865,425),
'afg':P(645,425),'china':P(720,455),'me':P(590,500),'india':P(675,510),'siam':P(755,530),
'indo':P(765,610),'ng':P(865,605),'waus':P(800,690),'eaus':P(880,680),
}
ADJ = {
'alaska':['nwt','alberta','kam'],'nwt':['alberta','ontario','greenland'],'greenland':['ontario','quebec','iceland'],
'alberta':['ontario','wus'],'ontario':['quebec','wus','eus'],'quebec':['eus'],'wus':['eus','cam'],'eus':['cam'],'cam':['ven'],
'ven':['peru','brazil'],'peru':['brazil','arg'],'brazil':['arg','naf'],
'iceland':['gb','scan'],'gb':['scan','neur','weur'],'scan':['neur','ukr'],'neur':['ukr','seur','weur'],'weur':['seur','naf'],
'seur':['ukr','me','egypt','naf'],'ukr':['ural','afg','me'],
'naf':['egypt','eaf','congo'],'egypt':['me','eaf'],'eaf':['congo','saf','madag','me'],'congo':['saf'],'saf':['madag'],
'ural':['sib','china','afg'],'sib':['yak','irk','mong','china'],'yak':['irk','kam'],'kam':['irk','mong','japan'],'irk':['mong'],
'mong':['china','japan'],'afg':['china','india','me'],'china':['siam','india'],'me':['india'],'india':['siam'],'siam':['indo'],
'indo':['ng','waus'],'ng':['eaus','waus'],'waus':['eaus'],
}
pairs=set()
for a,bs in ADJ.items():
  for b in bs: pairs.add(tuple(sorted((a,b))))
LANDMASS = [
 ['alaska','nwt','alberta','ontario','quebec','wus','eus','cam'],['greenland'],['ven','peru','brazil','arg'],
 ['iceland'],['gb'],['scan','neur','weur','seur','ukr','ural','sib','yak','irk','kam','mong','afg','china','me','india','siam'],
 ['naf','egypt','eaf','congo','saf'],['madag'],['japan'],['indo'],['ng'],['waus','eaus'],
]
SIZE={'greenland':(48,40),'iceland':(20,15),'gb':(17,30),'madag':(13,30),'japan':(14,34),'indo':(40,20),'ng':(36,16)}
def noisy(poly, amp=5, step=6, seed=0):
  rnd=random.Random(seed)
  ring=list(poly.exterior.coords)
  ls=LineString(ring); n=max(20,int(ls.length/step))
  pts=[]
  ph=[rnd.random()*6.28 for _ in range(4)]
  for i in range(n):
    p=ls.interpolate(i/n,normalized=True)
    q=ls.interpolate((i+0.5)/n,normalized=True)
    dx,dy=q.x-p.x,q.y-p.y; L=math.hypot(dx,dy) or 1
    t=i/n*6.283
    d=amp*(0.5*math.sin(t*7+ph[0])+0.3*math.sin(t*13+ph[1])+0.2*math.sin(t*29+ph[2]))
    pts.append((p.x-dy/L*d,p.y+dx/L*d))
  return Polygon(pts).buffer(0)
def build(T):
  masses=[]
  for gi,g in enumerate(LANDMASS):
    if len(g)==1 and g[0] in SIZE:
      x,y=T[g[0]]; a,b=SIZE[g[0]]
      pts=[(x+a*math.cos(t)*(1+0.12*math.sin(3*t+gi)),y+b*math.sin(t)*(1+0.1*math.cos(2*t))) for t in np.linspace(0,2*math.pi,60,endpoint=False)]
      shp=Polygon(pts)
    else:
      parts=[Point(T[t]).buffer(46) for t in g]
      for a,b in pairs:
        if a in g and b in g: parts.append(LineString([T[a],T[b]]).buffer(40))
      shp=unary_union(parts).buffer(14).buffer(-22)
    shp=noisy(shp,amp=6 if len(g)>1 else 3,seed=gi)
    if isinstance(shp,MultiPolygon): shp=max(shp.geoms,key=lambda p:p.area)
    masses.append((g,shp))
  # voronoi
  names=list(T); pts=np.array([T[n] for n in names])
  far=np.array([[-3000,-3000],[4000,-3000],[-3000,4000],[4000,4000]])
  vor=Voronoi(np.vstack([pts,far]))
  cells={}
  for i,n in enumerate(names):
    reg=vor.regions[vor.point_region[i]]
    if -1 in reg or not reg: raise Exception(n)
    cells[n]=Polygon([vor.vertices[j] for j in reg])
  out={}; geomadj=set()
  for g,shp in masses:
    for n in g:
      c=cells[n].intersection(shp)
      if isinstance(c,MultiPolygon):
        c=MultiPolygon([p for p in c.geoms if p.area>0.5])
        if len(c.geoms)==1: c=c.geoms[0]
      out[n]=c
    for a in g:
      for b in g:
        if a<b and out[a].buffer(0.5).intersection(out[b].buffer(0.5)).length>0 or (a<b and out[a].buffer(0.6).intersection(out[b].buffer(0.6)).area>8):
          geomadj.add((a,b))
  return masses,out,geomadj

def score(T):
  m,o,g=build(T)
  return len(g-pairs)+len([p for p in pairs if p not in g and any(p[0] in G and p[1] in G for G,_ in m)]),(m,o,g)
best,res=score(T); rr=random.Random(3)
movable=[n for n in T if n not in SIZE]
it=0
while best>0 and it<400:
  it+=1
  T2=dict(T); 
  for n in rr.sample(movable,3):
    x,y=T2[n]; T2[n]=(x+rr.uniform(-12,12),y+rr.uniform(-12,12))
  sc,r=score(T2)
  if sc<=best: best,res,T=sc,r,T2
print('score',best,'iters',it)
masses,out,geomadj=res
print('geom not classic',sorted(geomadj-pairs))
sea=sorted(p for p in pairs if p not in geomadj)
print('sea',sea)
def path(p):
  if isinstance(p,MultiPolygon): return ''.join(path(q) for q in p.geoms)
  c=list(p.exterior.coords)
  return 'M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in c[:-1])+'Z'
data={'W':W,'H':H,'lands':{},'masses':[path(s) for g,s in masses],'sea':[],'adj':sorted(list(pairs|geomadj))}
for n,p in out.items():
  lab=polylabel(max(p.geoms,key=lambda q:q.area) if isinstance(p,MultiPolygon) else p,0.5)
  data['lands'][n]={'d':path(p),'x':round(lab.x,1),'y':round(lab.y,1),'a':round(p.area)}
for a,b in sea:
  if (a,b)==('alaska','kam'):
    data['sea'].append([T['alaska'][0]-30,T['alaska'][1],5,T['alaska'][1]]); data['sea'].append([T['kam'][0]+25,T['kam'][1],W-5,T['kam'][1]]); continue
  pa,pb=out[a],out[b]
  from shapely.ops import nearest_points
  q1,q2=nearest_points(pa,pb)
  data['sea'].append([round(q1.x,1),round(q1.y,1),round(q2.x,1),round(q2.y,1)])
json.dump(data,open('map.json','w'))
print({n:v['a'] for n,v in data['lands'].items()})
