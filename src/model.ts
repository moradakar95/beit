// All lengths are centimetres. This one model will drive both 2D and 3D.
export type Pt={x:number;y:number}
export type Wall={id:string;a:Pt;b:Pt;thickness:number;height:number}
export type Opening={id:string;kind:'door'|'window';wallId:string;offset:number;width:number;height:number;sill:number}
// z = height of the bottom edge above the floor, used by wall-hung pieces (art, mirrors).
export type Furniture={id:string;model:string;x:number;y:number;rotation:number;w:number;d:number;h:number;color?:string;z?:number}
export type RoomMeta={id:string;anchor:Pt;name:string;wallColor?:string;floor?:string;light?:number;tone?:string}
export type Project={walls:Wall[];openings:Opening[];furniture:Furniture[];rooms:RoomMeta[]}
export const empty:Project={walls:[],openings:[],furniture:[],rooms:[]}
export const uid=()=>Math.random().toString(36).slice(2,9)
