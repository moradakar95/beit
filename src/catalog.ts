export const cats={living:['المعيشة','Living'],bedroom:['النوم','Bedroom'],kitchen:['المطبخ','Kitchen'],bath:['الحمام','Bathroom'],office:['المكتب','Office']}
export type Cat=keyof typeof cats
export type Item={cat:Cat;ar:string;en:string;size:[number,number,number];color:string}
const m=(cat:Cat,ar:string,en:string,size:[number,number,number],color:string):Item=>({cat,ar,en,size,color})
export const catalog:Record<string,Item>={
 sofa:m('living','كنبة','Sofa',[210,90,85],'#6b8f8a'),armchair:m('living','فوتيه','Armchair',[90,85,85],'#a8765a'),
 coffee:m('living','ترابيزة قهوة','Coffee table',[110,60,45],'#8a6440'),tv:m('living','وحدة تلفزيون','TV unit',[180,45,50],'#54463a'),
 bed2:m('bedroom','سرير مزدوج','Double bed',[160,200,100],'#8fa3c4'),bed1:m('bedroom','سرير فردي','Single bed',[100,200,100],'#9db8a0'),
 wardrobe:m('bedroom','دولاب','Wardrobe',[180,60,220],'#b59a78'),night:m('bedroom','كومودينو','Nightstand',[50,40,50],'#8a6440'),
 counter:m('kitchen','رخامة مطبخ','Counter',[180,60,90],'#c9c4ba'),fridge:m('kitchen','ثلاجة','Fridge',[70,70,180],'#aeb8bf'),
 stove:m('kitchen','بوتاجاز','Stove',[60,60,90],'#4d5358'),dining:m('kitchen','سفرة','Dining table',[160,90,75],'#9a7048'),
 toilet:m('bath','قاعدة حمام','Toilet',[40,70,75],'#e8eef2'),basin:m('bath','حوض','Basin',[60,45,85],'#dfe8ee'),
 bathtub:m('bath','بانيو','Bathtub',[170,75,55],'#d3e4ee'),
 desk:m('office','مكتب','Desk',[140,70,75],'#7d6a55'),chair:m('office','كرسي','Chair',[50,50,90],'#3f5873'),
 shelf:m('office','مكتبة','Bookshelf',[90,30,190],'#94704e'),
 plant:m('living','زرعة','Plant',[40,40,90],'#5f8f4e'),lamp:m('living','أباجورة','Floor lamp',[40,40,160],'#c7a84a'),washer:m('bath','غسالة','Washer',[60,60,85],'#b8c4cc')}
