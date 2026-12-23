# Lights-off render of the street, used for the shuttered shops.
from pathlib import Path
B=Path(__file__).resolve().parent.parent/'build'; B.mkdir(exist_ok=True)
import lib
o=lib.glass
lib.glass=lambda l,x,y,w,h,lit=0,seed=0:o(l,x,y,w,h,0,seed)
import street
street.l.im.save(B/'dark.png'); street.BARE.save(B/'bare.png')
