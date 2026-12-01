export function promotionActive(p:{active:boolean;starts_at:string;ends_at:string},now:number){return p.active&&Date.parse(p.starts_at)<=now&&Date.parse(p.ends_at)>now;}
export function popupEligible(id:string,hidden:readonly string[],seen:readonly string[]){return !hidden.includes(id)&&!seen.includes(id);}
