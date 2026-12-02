"""Generate 100 offline, accessible, original IGCSE Physics revision illustrations.
These are conceptual teaching schematics, NOT replicas of Cambridge exam drawings.
The mapping is by stable question ID, so filtering/single-paper mode preserves the illustration.
"""
from pathlib import Path
from xml.sax.saxutils import escape
import json, math, textwrap

root = Path(__file__).resolve().parent.parent
qs = json.loads((root/'data'/'content'/'questions.json').read_text())[:100]
output = root/'assets'/'explanations'
output.mkdir(parents=True, exist_ok=True)
C = {'ink':'#254a42','blue':'#1779a5','aqua':'#32a9ac','amber':'#e7a047','red':'#cd6454','gray':'#81968e','grid':'#dbe9e4','green':'#4b8b67','white':'#ffffff','pale':'#f5faf7'}

def txt(x,y,s,size=16,color='ink',weight='600',anchor='start',extra=''):
    return f'<text x="{x}" y="{y}" font-family="Inter,Arial,Helvetica,sans-serif" font-size="{size}" fill="{C.get(color,color)}" font-weight="{weight}" text-anchor="{anchor}" {extra}>{escape(str(s))}</text>'
def ln(x1,y1,x2,y2,color='ink',w=3,dash='',marker=False):
    dash_attr = f' stroke-dasharray="{dash}"' if dash else ''
    marker_attr = ' marker-end="url(#arr)"' if marker else ''
    return f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{C.get(color,color)}" stroke-width="{w}" stroke-linecap="round"{dash_attr}{marker_attr}/>'
def rect(x,y,w,h,color='pale',r=10,stroke=None,sw=2):
    return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{C.get(color,color)}"'+(f' stroke="{C.get(stroke,stroke)}" stroke-width="{sw}"' if stroke else '')+'/>'
def cir(x,y,r,color='blue',stroke=None,w=2):
    return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{C.get(color,color)}"'+(f' stroke="{C.get(stroke,stroke)}" stroke-width="{w}"' if stroke else '')+'/>'
def path(d,color='blue',w=3,fill='none',dash=''):
    return f'<path d="{d}" stroke="{C.get(color,color)}" stroke-width="{w}" fill="{C.get(fill,fill)}" stroke-linejoin="round" stroke-linecap="round"'+(f' stroke-dasharray="{dash}"' if dash else '')+'/>'
def label(x,y,s,scale=15):
    return txt(x,y,s,scale,'ink','600')
def axis(x=98,y=260,w=525,h=162,xlab='Time',ylab='Value'):
    return ln(x,y,x+w,y,'gray',2,marker=True)+ln(x,y,x,y-h,'gray',2,marker=True)+txt(x+w-15,y+26,xlab,14,'gray','600','end')+txt(x-72,y-h-5,ylab,14,'gray','600')
def wave(dense=False):
    return path('M112 185 C143 185 143 125 174 125 S205 245 236 245 S267 125 298 125 S329 245 360 245 S391 125 422 125 S453 245 484 245 S515 125 546 125 S577 185 608 185',w=4)
def particles(inside=(150,126,290,116),count=12,spacing=1):
    x,y,w,h=inside
    p=''
    for k in range(count):
        xx=x+12+(k*97%max(20,int(w-24)))
        yy=y+12+(k*41%max(20,int(h-24)))
        p+=cir(xx,yy,4 if spacing else 5,'blue')
    return p

def scene(kind,number,q):
    s=''
    if kind=='energy_kinetic':
        s+=ln(120,251,610,251,'gray',2)
        s+=rect(165,164,155,69,'#e3f0f7',10,'blue')+rect(424,164,155,69,'#e8f1e6',10,'green')
        for x in (190,289,448,548):s+=cir(x,246,14,'ink')
        s+=ln(331,194,387,194,'blue',4,marker=True)+ln(582,194,619,194,'green',4,marker=True)
        s+=txt(245,138,'mass m',18,'blue','800','middle')+txt(503,138,'mass 2m',18,'green','800','middle')
        s+=txt(342,173,'speed v',15,'blue')+txt(579,177,'v/2',15,'green')
    elif kind=='thermalradiation':
        s+=rect(211,142,165,101,'#384c4b',12)+txt(294,199,'black',21,'white','700','middle')
        for k in range(5):
            xx=397+k*19
            s+=path(f'M{xx} {145+k%2*16} q45 -29 80 -15','amber',2)
        s+=txt(429,111,'infrared rays',17,'amber')
        s+=txt(230,264,'↑ temperature → ↑ radiation',15,'ink')
    elif kind=='boilingvs':
        s+=rect(144,120,182,139,'#eaf4fa',8,'blue')+rect(425,175,212,84,'#eaf4fa',8,'blue')
        s+=rect(145,183,180,73,'#bce1ee',3)+rect(427,200,209,56,'#bce1ee',3)
        for k in range(6):s+=cir(173+k*22,212+k%2*12,6,'white','blue')
        for k in range(4):s+=ln(461+k*42,192,466+k*42,150,'amber',2,marker=True)
        s+=txt(231,107,'Boiling',17,'blue','700','middle')+txt(521,162,'Evaporation',17,'blue','700','middle')
        s+=txt(191,279,'throughout',14,'ink')+txt(474,279,'at surface',14,'ink')
    elif kind=='transfermodes':
        for idx,title in enumerate(('Conduction','Convection','Radiation')):
            x=102+idx*203
            s+=rect(x,123,180,125,'#eaf5f4',10,'grid')+txt(x+90,107,title,16,'ink','800','middle')
        s+=rect(127,175,115,18,'#b8d1ce',4)+ln(141,184,240,184,'red',3,marker=True)
        s+=path('M352 211 Q321 148 384 143 Q449 173 387 226','blue',3)
        s+=cir(547,188,24,'#f7c66a','amber')
        for k in range(3):s+=ln(583,170+k*18,645,158+k*18,'amber',3,marker=True)
    elif kind=='monochrome':
        # One wavelength enters and leaves the prism: no colour separation.
        s+=path('M310 96 L431 256 L199 256 Z','gray',3,'#edf4f6')
        s+=ln(112,182,284,182,'red',4,marker=True)
        s+=path('M284 182 L369 208 L570 229','red',4)
        s+=txt(121,159,'single colour',17,'red')+txt(488,207,'same colour',17,'red')
    elif kind=='gascomparison':
        # Gas has large particle spacing; liquid particles remain much closer together.
        s+=rect(125,100,220,176,'#d2e9f5',12,'blue')+rect(408,100,220,176,'#eaf5f6',12,'aqua')
        for k in range(35):
            xx=139+(k*39%180); yy=185+(k*47%66)
            s+=cir(xx,yy,5,'blue')
        for k in range(13):
            xx=424+(k*71%184); yy=115+(k*97%144)
            s+=cir(xx,yy,5,'blue')
        s+=txt(238,87,'liquid: close',16,'blue','700','middle')
        s+=txt(520,87,'gas: far apart',16,'blue','700','middle')
    elif kind=='virtual_lens':
        # Object inside focal length: refracted rays diverge; backward extensions meet left.
        s+=path('M385 90 Q348 188 385 280 Q421 188 385 90 Z','blue',3,'#d3eff7')
        s+=ln(130,201,640,201,'gray',2,dash='6 5')
        s+=ln(297,201,297,142,'red',4,marker=True)
        s+=path('M297 142 L385 142 L592 83','red',3)
        s+=path('M297 142 L385 183 L592 248','amber',3)
        s+=path('M385 142 L180 201','red',2,dash='5 6')
        s+=path('M385 183 L180 116','amber',2,dash='5 6')
        s+=txt(264,123,'object',15,'red')+txt(430,105,'diverging rays',16,'ink')
        s+=txt(162,97,'backward extensions',14,'gray')
    elif kind=='planemirror':
        s+=ln(370,87,370,268,'gray',7)
        s+=rect(238,151,20,77,'#d9e8f5',5,'blue')
        s+=rect(482,151,20,77,'#edf0ed',5,'gray')
        s+=path('M258 160 L370 199 L495 161','blue',3)
        s+=path('M258 227 L370 199 L495 224','blue',3)
        s+=path('M370 199 L495 161 M370 199 L495 224','gray',2,dash='6 6')
        s+=txt(221,139,'object',16,'blue')+txt(472,136,'virtual',16,'gray')
    elif kind=='energy_meter':
        s+=rect(162,112,420,153,'#f2f7f3',15,'gray')
        s+=rect(230,139,281,55,'#e5f1e6',8,'green')
        s+=txt(370,178,'1.0 kWh',34,'green','800','middle')
        s+=txt(370,227,'energy = power × time',17,'ink','700','middle')
    elif kind in ('measure','cylinder','stopwatch','massweight'):
        s+=rect(130,155,400,26,'#f5dfad',3,'amber')
        for k in range(21): s+=ln(145+18*k,159,145+18*k,181 if k%5==0 else 171,'ink',2)
        s+=rect(240,108,180,37,'#c97e60',7,stroke='red')+txt(330,134,'object',16,'white','700','middle')
        s+=ln(240,97,420,97,'blue',2)+ln(240,89,240,105,'blue',2)+ln(420,89,420,105,'blue',2)
        s+=txt(330,86,'length',16,'blue','800','middle')
        if kind=='cylinder':s+=cir(548,150,28,'#edd9bf','amber')+cir(548,150,4,'blue')+txt(548,199,'radius r',14,'ink','700','middle')
        if kind=='stopwatch':s+=cir(565,158,43,'white','gray')+ln(565,158,576,131,'blue',4)+ln(565,113,565,102,'gray',4)
        if kind=='massweight':s+=ln(330,135,330,225,'red',3,marker=True)+txt(343,213,'weight',16,'red')
    elif kind in ('speedgraph','slope','distancegraph','curves','lamp_iv','analog'):
        s+=axis(xlab='Time / input',ylab='Speed / output')
        if kind=='speedgraph': s+=path('M110 252 L260 142 L395 142 L515 220','blue',4)+txt(175,174,'gradient = a',16,'blue')
        elif kind=='slope': s+=path('M110 250 L505 132','blue',4)+ln(170,230,342,230,'amber',2)+ln(342,230,342,179,'amber',2)+txt(200,225,'Δt',15,'amber')+txt(352,213,'Δv',15,'amber')
        elif kind=='curves': s+=path('M110 119 C150 155 185 195 278 214 S430 245 540 247','blue',4)+txt(300,147,'p ∝ 1/V',17,'blue')
        elif kind=='lamp_iv':s+=path('M111 248 C200 157 330 131 538 120','blue',4)+txt(310,157,'rising resistance',16,'ink')+txt(530,286,'Voltage, V',15,'ink')+txt(100,74,'Current, I',15,'ink')
        elif kind=='analog':s+=path('M108 186 C130 115 160 240 187 186 S260 132 281 186 S356 240 387 186 S455 130 491 186','blue',3)+path('M108 244 H182 V201 H265 V244 H364 V201 H461 V244 H530','amber',3)
        else:s+=path('M110 245 C205 250 245 104 335 114 S455 145 540 72','blue',4)
    elif kind in ('force','braking','impulse','drag','spring','equilibrium','moments'):
        s+=ln(128,253,612,253,'gray',2)
        s+=rect(260,165,156,86,'#eaf0e9',8,'ink')+txt(338,216,'m',25,'ink','700','middle')
        if kind=='spring':
            s+=ln(340,101,340,115,'gray')+path('M340 116 l-22 9 44 9 -44 9 44 9 -22 11','blue',4)+ln(340,164,340,166,'gray',3)
            s+=ln(440,211,440,125,'blue',3,marker=True)+txt(456,125,'F = kx',17,'blue')
        elif kind=='moments':
            s=path('M145 174 H581','ink',8)+path('M350 180 l-34 65 h68 z','amber',2,'#f4e1bb')+ln(172,104,172,159,'red',3,marker=True)+ln(535,104,535,159,'red',3,marker=True)+txt(147,95,'F₁',16,'red')+txt(512,95,'F₂',16,'red')+txt(342,259,'pivot',15,'ink','600','middle')
        elif kind=='equilibrium':
            s+=ln(340,146,340,106,'green',3,marker=True)+ln(340,252,340,296,'red',3,marker=True)
            s+=ln(262,205,215,205,'green',3,marker=True)+ln(417,205,464,205,'red',3,marker=True)+txt(466,198,'ΣF = 0',17,'ink')
        else:
            s+=ln(419,205,567,205,'blue',4,marker=True)+ln(260,226,171,226,'red',4,marker=True)
            s+=txt(487,190,'motion',16,'blue','700','middle')+txt(159,206,'force',16,'red','700','middle')
    elif kind in ('energy','hill','sunheat','radiation','geothermal','sunfusion','fusion','electricenergy'):
        s+=cir(185,172,48,'#f6b954','amber')
        if kind in ('hill','energy'):
            s=path('M105 259 L260 110 L430 259','gray',4, '#e5f0e7')+cir(265,124,11,'blue')+cir(428,247,11,'blue')+ln(465,125,465,249,'amber',3,marker=True)+txt(485,194,'height h',16,'amber')
        elif kind=='geothermal':s+=path('M315 247 C350 165 415 147 476 234','red',5)+txt(335,116,'Earth’s interior',18,'ink')
        elif kind in ('sunfusion','fusion'):s+=cir(475,165,20,'blue')+cir(520,165,20,'aqua')+ln(420,165,350,165,'amber',3,marker=True)+txt(475,120,'H nuclei',16,'ink')
        else:s+=path('M250 155 L470 155','amber',3)+ln(285,155,360,155,'amber',4,marker=True)+rect(470,115,40,84,'#8ab8de',4)+txt(438,101,'Earth / load',17,'ink')
    elif kind in ('pressure','liquid','pressurewhale','liquidgas','gas','compression','boyle','thermal','expansion','evaporation','boiling'):
        s+=rect(160,92,340,185,'#eaf5fa',8,'blue')
        if kind in ('gas','compression','boyle','thermal'):
            s+=particles((175,108,300,150),21)+ln(475,105,475,258,'amber',9)
            s+=ln(528,170,485,170,'red',3,marker=True)+txt(514,148,'piston',16,'red')
        elif kind=='liquidgas':
            s+=rect(160,168,340,110,'#c7e5ef',1)+particles((175,178,300,80),21)
            s+=cir(540,126,7,'blue')+cir(590,196,7,'blue')
        elif kind in ('pressure','liquid','pressurewhale'):
            s+=rect(162,157,335,120,'#a9d9e9',1)+ln(502,174,578,174,'amber',2)+ln(502,250,578,250,'amber',2)+ln(565,178,565,246,'amber',2,marker=True)+txt(584,218,'h',18,'amber')
            s+=txt(230,239,'liquid',18,'blue')
        elif kind=='evaporation':
            s+=rect(162,183,336,94,'#abdde9',1)+particles((180,197,300,50),14)
            for k in range(5):s+=ln(205+k*62,178,211+k*62,117,'amber',2,marker=True)
        elif kind=='boiling':
            s+=rect(162,180,335,98,'#abdde9',1)+cir(300,234,12,'white','blue')+cir(380,215,6,'white','blue')+path('M210 294 q20 20 40 0 m40 0 q20 20 40 0','red',3)
        elif kind=='expansion':s+=rect(170,179,155,65,'#b3e7ed',4)+rect(365,149,160,95,'#b3e7ed',4)+ln(325,208,365,208,'amber',3,marker=True)
    elif kind in ('convection','cooling','conduction','transfer'):
        if kind=='cooling':
            s+=axis(xlab='time',ylab='temperature')+path('M112 108 C202 161 325 190 526 213','blue',4)+path('M112 108 C202 207 320 235 526 245','red',4)+txt(435,189,'foil',16,'blue')+txt(420,258,'black',16,'red')
        else:
            s+=rect(160,104,340,167,'#d9ecf4',8,'blue')
            s+=path('M225 220 C187 157 258 124 303 142','red',4)+path('M386 143 C456 139 478 210 403 241','blue',4)
            s+=txt(220,112,'warm rises',16,'red')+txt(374,111,'cool sinks',16,'blue')
    elif kind in ('wave','sound','rarefaction','diffraction','ultrasound'):
        if kind in ('sound','rarefaction'):
            for k in range(96):
                x=150+k*5.0+(k//24)*11
                y=126+(k*37%8)*16
                if kind=='rarefaction' and 280 < x < 390 and k%3:continue
                s+=cir(round(x,1),y,2.6,'blue')
            s+=txt(150,105,'compression',16,'ink')+txt(380,105,'rarefaction',16,'ink')
        elif kind=='diffraction':
            s+=ln(338,90,338,170,'gray',9)+ln(338,215,338,290,'gray',9)
            for radius in (40,73,104):s+=path(f'M338 {192-radius} A{radius} {radius} 0 0 1 338 {192+radius}','blue',2)
            s+=txt(140,183,'sound wave',16,'blue')
        else:s+=wave()+ln(174,90,298,90,'amber',2)+ln(174,84,174,98,'amber',2)+ln(298,84,298,98,'amber',2)+txt(230,80,'λ',24,'amber','800','middle')
    elif kind in ('refraction','reflection','lens','mirror','prism','spectrum','vision'):
        if kind=='prism' or kind=='spectrum':
            s+=path('M310 101 L418 257 L195 257 Z','gray',3,'#edf4f6')+ln(108,185,279,185,'blue',4,marker=True)
            s+=path('M360 203 L576 174','red',3)+path('M360 203 L576 209','green',3)+path('M360 203 L576 245','blue',3)
            s+=txt(570,157,'red',14,'red')+txt(567,262,'violet',14,'blue')
        elif kind=='lens' or kind=='vision':
            s+=path('M350 85 Q310 180 350 274 Q394 180 350 85 Z','blue',3,'#c8ebfa')
            s+=ln(130,178,590,178,'gray',2,dash='5 5')
            s+=path('M174 133 L350 133 L542 178','red',3)+path('M174 133 L350 178 L542 214','amber',3)
            s+=txt(362,102,'lens',15,'blue')
        else:
            s+=ln(120,185,608,185,'gray',6)+ln(355,78,355,278,'gray',2,dash='6 5')
            s+=path('M180 95 L355 185','blue',4)
            if kind=='refraction':s+=path('M355 185 L454 267','red',4)
            else:s+=path('M355 185 L527 96','red',4)
            s+=txt(369,97,'normal',15,'gray')
    elif kind in ('circuit','parallel','overload','diode','relay','transformer','magnet','field','wirefield','electron','charges','digital'):
        if kind in ('parallel','circuit','overload','diode'):
            s+=path('M146 133 H555 V251 H146 Z','ink',3)
            s+=ln(245,124,245,142,'blue',4)+ln(261,128,261,137,'blue',4)
            s+=rect(340,125,98,17,'white',2,'blue')
            if kind=='parallel':s+=ln(146,202,555,202,'ink',3)+rect(340,195,98,16,'white',2,'blue')
            if kind=='diode':s+=path('M345 197 L377 212 L345 225 Z','blue',2,'#cee9fa')+ln(377,197,377,225,'blue',4)
            if kind=='overload':
                for k in range(3): s+=ln(235+k*80,167,235+k*80,212,'red',5)
                s+=txt(281,115,'large total current',16,'red')
            else:s+=txt(325,107,'circuit',16,'ink')
        elif kind=='relay':
            for k in range(5):s+=cir(250+k*22,201,12,'white','blue')
            s+=ln(390,140,482,140,'gray',4)+ln(482,140,503,119,'gray',3)+txt(218,111,'coil',17,'blue')+txt(431,185,'contact',17,'ink')
        elif kind=='transformer':
            s+=rect(300,89,140,160,'#e5ece9',15,'gray',6)
            for k in range(6):s+=cir(290,106+k*26,12,'white','blue')
            for k in range(3):s+=cir(448,123+k*45,12,'white','red')
            s+=txt(208,110,'primary',16,'blue')+txt(468,110,'secondary',16,'red')
        elif kind=='magnet':
            s+=rect(260,145,100,66,'#d6695a',4)+rect(360,145,100,66,'#4c85bd',4)+txt(308,185,'N',25,'white','700','middle')+txt(410,185,'S',25,'white','700','middle')
            for r in (65,98):s+=path(f'M260 {178-r/2} C150 {178-r} 575 {178-r} 460 {178-r/2}','blue',2)
        elif kind=='wirefield':
            s+=cir(359,188,22,'white','ink',3)+txt(359,195,'×',29,'blue','800','middle')
            for r in (50,88,118):s+=f'<circle cx="359" cy="188" r="{r}" stroke="{C["aqua"]}" fill="none" stroke-width="2"/>'
            s+=txt(468,135,'clockwise B',16,'ink')
        elif kind=='charges':
            s+=cir(260,185,54,'#e5eefb','blue')+txt(260,194,'+',29,'blue','800','middle')
            s+=cir(475,185,54,'#f8e4e0','red')+txt(475,194,'−',30,'red','800','middle')
            s+=ln(323,185,415,185,'green',3,marker=True)+txt(346,165,'attract',16,'green')
        elif kind=='digital':
            s+=axis(xlab='time',ylab='signal')+path('M100 245 H185 V145 H285 V245 H390 V145 H492 V245 H525','blue',4)+txt(545,155,'1',20,'blue')+txt(545,249,'0',20,'blue')
        else:
            s+=rect(290,141,132,75,'#d6eef8',14,'blue')+ln(350,142,350,86,'blue',3,marker=True)+ln(414,180,495,180,'red',3,marker=True)
            s+=txt(284,123,'field',16,'ink')
    elif kind in ('nuclear','decay','shield','detector','ion','plates'):
        if kind=='nuclear':
            for dx,dy,color in [(-18,-10,'blue'),(18,0,'red'),(0,22,'blue'),(23,27,'red'),(-23,20,'red')]:s+=cir(352+dx,170+dy,22,color)
            s+=ln(450,170,532,170,'amber',3,marker=True)+txt(245,104,'nucleus',18,'ink')
        elif kind=='decay':
            s+=axis(xlab='time',ylab='count rate')+path('M110 110 C163 158 211 193 277 214 S416 249 522 252','blue',4)
            s+=ln(110,185,285,185,'amber',2,dash='5 5')+txt(325,164,'½',30,'amber')
        elif kind=='shield':
            s+=rect(310,100,58,167,'#bdc5c9',3,'gray')+path('M168 178 H302','red',4)+path('M372 178 H450','gray',2,dash='7 5')+txt(280,88,'shield',16,'ink')
            s+=txt(148,149,'radiation',15,'red')
        elif kind=='detector':
            s+=rect(220,150,150,78,'#e8f4f6',11,'blue')+rect(427,151,95,76,'#fff5e1',9,'amber')+ln(370,185,427,185,'ink',3)
            s+=txt(293,195,'detector',16,'blue','700','middle')+txt(475,194,'counter',16,'ink','700','middle')
        elif kind=='ion':
            s+=cir(360,170,47,'#f4e2cd','amber')
            for k in range(5):s+=cir(360+105*math.cos(k*2*math.pi/5),170+75*math.sin(k*2*math.pi/5),10,'blue')
            s+=txt(360,177,'+',24,'red','800','middle')+txt(490,160,'extra e⁻',17,'blue')
        elif kind=='plates':
            s+=rect(150,87,445,16,'#f7c3b7',2)+rect(150,277,445,16,'#b3daed',2)
            s+=txt(600,101,'−',22,'red')+txt(600,290,'+',22,'blue')
            s+=path('M172 180 Q370 178 510 105','red',3)+path('M172 180 Q370 178 510 274','blue',3)+ln(172,180,510,180,'gray',2,dash='5 5')
    elif kind in ('satellite','orbit','space','star'):
        s+=cir(325,199,58,'#76b1cb','blue')
        s+=f'<ellipse cx="325" cy="199" rx="220" ry="95" fill="none" stroke="{C["gray"]}" stroke-width="2" stroke-dasharray="7 7"/>'
        s+=rect(534,167,44,26,'#e8d8a9',2,'amber')
        s+=txt(486,115,'satellite / star',16,'ink')
    else:
        s+=axis()+path('M113 246 L493 121','blue',4)
    return s

# Every line specifies an original teaching visual tailored to a stable Paper 2 question.
# "kind" selects a schematic; "fact" is a question-specific takeaway, not a generic placeholder.
configs = [
('measure','Use a ruler for length','Length ≈ 2 cm'),
('slope','Acceleration from gradient','a = Δv / Δt'),
('massweight','A gravitational field produces weight','W = mg'),
('spring','Extension produces a restoring force','F = kx = 2.0 N upward'),
('moments','Moments balance about the pivot','Σ clockwise = Σ anticlockwise'),
('braking','Braking changes momentum','F = Δp / Δt'),
('energy_kinetic','Kinetic energy depends on speed²','Eₖ = ½mv²'),
('hill','Work against gravity depends on height','W = mgh'),
('pressure','Liquid pressure increases with depth','p = ρgh'),
('compression','Compression increases collisions','T constant: pV = constant'),
('gas','Wall collisions change particle momentum','Force comes from Δp / Δt'),
('curves','Inverse pressure–volume relationship','p ∝ 1/V'),
('expansion','Liquids expand when heated','ρ = m / V'),
('convection','Warm fluid rises; cool fluid sinks','Density difference drives flow'),
('sunheat','Radiation crosses empty space','No medium needed'),
('cooling','Shiny foil is a poor IR emitter','Slower cooling → upper curve'),
('wave','Transverse oscillations','λ: repeat distance'),
('ultrasound','Ultrasound has a short wavelength','Higher f → smaller λ'),
('refraction','Measure angles from the normal','n = sin i / sin r'),
('virtual_lens','Divergent rays give a virtual image','Trace rays backward'),
('monochrome','One colour means one wavelength','Monochromatic beam'),
('spectrum','Infrared lies beyond visible red','Longer λ than red'),
('satellite','Microwaves carry satellite TV','EM radiation through atmosphere'),
('rarefaction','Quieter sound: weaker compressions','Pressure variation decreases'),
('magnet','Outside a magnet, B goes N → S','Magnetic field lines'),
('charges','Positive balloon and negative rod','Electron transfer causes charging'),
('energy_meter','Kilowatt-hour measures energy','1 kWh = 3.6 × 10⁶ J'),
('diode','Diode conducts one way','Forward bias permits current'),
('parallel','Parallel resistance is reduced','1/R = 1/R₁ + 1/R₂'),
('overload','Many loads draw large current','Excess current heats wires'),
('relay','Current magnetises relay coil','Coil → armature → contacts'),
('electron','Electron force reverses direction','Negative charge: reverse rule'),
('transformer','Ideal transformer ratios','Vₛ/Vₚ = Nₛ/Nₚ'),
('nuclear','Fusion combines light nuclei','²H + ³H → ⁴He + n'),
('detector','Detector pulses go to a counter','Measure counts per minute'),
('plates','Charged particles bend differently','α + ; β − ; γ neutral'),
('decay','Subtract background to find half-life','Source count halves'),
('shield','Reduce exposure to radiation','Time · distance · shielding'),
('satellite','Geostationary orbit: 24 h','height = orbital radius − Rₑ'),
('sunfusion','The Sun is powered by fusion','Hydrogen → helium + energy'),
('cylinder','Measure cylinder length and diameter','V = πr²h'),
('speedgraph','Straight slope means constant a','a = gradient'),
('massweight','Newton and kilonewton: force units','1 kN = 1000 N'),
('equilibrium','Zero force and zero moment','ΣF = 0; ΣM = 0'),
('moments','Use moment arms about a pivot','F × perpendicular distance'),
('force','Newton’s second law','a = F/m = 4.0 m/s²'),
('hill','Some potential energy becomes heat','E wasted = mgh − ½mv²'),
('geothermal','Geothermal heat comes from Earth','Not powered by the Sun'),
('pressurewhale','Hydrostatic pressure below sea surface','p = ρgh'),
('gascomparison','Gas particles are farther apart','Higher T → higher mean speed'),
('compression','Gas in a sealed syringe','Smaller V → larger p'),
('curves','Boyle’s law: pV fixed','p versus V is a curve'),
('thermal','Heating water raises temperature','E = mcΔT'),
('evaporation','Evaporation is at the surface','Energetic particles escape'),
('boilingvs','Boiling and evaporation differ','Boiling occurs throughout liquid'),
('thermalradiation','Hot black surfaces emit strongly','Increase T to increase emission'),
('wave','Time period to wavelength','λ = vT'),
('refraction','Slower light has shorter λ','f stays the same'),
('planemirror','Plane mirror makes virtual image','Upright · same size'),
('reflection','Equal angles measured to normal','i = r'),
('vision','Diverging lens corrects myopia','Move focus back onto retina'),
('digital','Digital signal has two states','Binary: 0 and 1'),
('sound','Loudness depends on amplitude','Pitch depends on frequency'),
('rarefaction','Low pressure in rarefaction','Particles farther apart'),
('magnet','N → S around bar magnet','Field is continuous'),
('relay','Switchable electromagnet','Current ON/OFF controls magnet'),
('lamp_iv','Filament lamp resistance rises','I–V slope gets smaller'),
('energy_meter','Power and energy in a resistor','E = IVt'),
('parallel','Resistors in parallel','1/R = 1/40 + 1/Rᵧ'),
('overload','Avoid overloading extension leads','More appliances → more current'),
('wirefield','Current into page: clockwise field','Right-hand grip rule'),
('electron','Electron deflects in magnetic field','Force opposite positive charge'),
('transformer','Ideal transformer conserves power','VₚIₚ = VₛIₛ'),
('ion','Negative ion has extra electrons','electrons > protons'),
('plates','Charges moving between plates','α bends to − ; β to +'),
('nuclear','Alpha decay: mass number −4','Atomic number decreases by 2'),
('decay','Half-life with background correction','source = total − background'),
('shield','Lead shielding attenuates radiation','Absorption lowers dose'),
('orbit','Moon completes an orbit','T = 2πr / v'),
('space','Light-years measure distance','4.3 ly ≈ 4.1 × 10¹³ km'),
('stopwatch','Use a stopwatch for time','Time is measured in seconds'),
('impulse','Mass from momentum and energy','m = p² / (2Eₖ)'),
('speedgraph','Speed after constant acceleration','v = u + at'),
('massweight','Mass unchanged; weight depends on g','W = mg'),
('drag','Drag force opposes motion','Air resistance points backward'),
('moments','Principle of moments','Px = Qy + R(y+z)'),
('impulse','Impulse is change in momentum','Δp = m(v − u)'),
('sunheat','Energy sources linked to the Sun','Wind and fossils: solar origin'),
('pressure','Pressure increases with depth','p = ρgh'),
('gas','Gas particles are widely spaced','Random motion in all directions'),
('compression','Higher T and lower V give higher p','pV/T = constant'),
('boyle','Gas at constant temperature','p₁V₁ = p₂V₂'),
('thermal','Internal energy rises with T','Particles gain kinetic energy'),
('conduction','Metal conducts away energy faster','Metal feels colder than plastic'),
('transfermodes','Conduction, convection, radiation','Different transfer mechanisms'),
('sunheat','Radiation transfers through vacuum','No material particles needed'),
('wave','Waves transfer energy','Medium particles oscillate'),
('diffraction','Sound spreads through a gap','Strong when λ ≈ opening width'),
('refraction','Slowing in glass bends light','n = c/v'),
('virtual_lens','Converging lens: virtual image','Backward extensions intersect')
]
assert len(configs)==100, len(configs)

manifest={}
for number,(q,(kind,heading,fact)) in enumerate(zip(qs,configs),1):
    # 760×390: concept diagram at top, compact formula panel along bottom.
    title=heading
    ttl=txt(27,52, f'{number:03d}  {title}', 22,'ink','800')
    mid=scene(kind,number,q)
    foot=rect(30,307,700,52,'#edf5ed',12)+txt(52,339,fact,17,'green','800')
    subtitle=txt(734,381,'Teaching schematic · not to scale',12,'gray','500','end')
    svg=f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 390" role="img" aria-label="{escape(heading)}. {escape(fact)}">
    <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto-start-reverse"><path d="M0 0 L8 4 L0 8 z" fill="{C['blue']}"/></marker></defs>
    {rect(1,1,758,388,'#ffffff',17,'grid',1)}
    {ttl}{mid}{foot}{subtitle}
    </svg>'''
    target=output/f'p2_{number:03d}.svg'
    target.write_text(svg,encoding='utf-8')
    manifest[q['id']]={'number':number,'file':f'assets/explanations/p2_{number:03d}.svg','heading':heading,'fact':fact, 'kind':kind}

(root/'data'/'manifests'/'explanation_diagrams_manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
# JS table holds exact SVG bytes for predictable offline HTML and ZIP render, without 100 file requests.
js='window.PHYSICS_EXPLANATION_DIAGRAMS = '+json.dumps({qid:{'number':ent['number'],'heading':ent['heading'],'fact':ent['fact'],'svg':(root/ent['file']).read_text(encoding='utf-8')} for qid,ent in manifest.items()},ensure_ascii=False,separators=(',',':'))+';\n'
(root/'src'/'explanation_diagrams.js').write_text(js,encoding='utf-8')
print('Created',len(manifest),'illustrations;', round(sum(p.stat().st_size for p in output.glob('*.svg'))/1024),'KB SVG total')
