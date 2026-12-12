import {useEffect,useState} from 'react';
import {Dialog,DialogContent,DialogDescription,DialogFooter,DialogHeader,DialogTitle} from '@/components/ui/dialog';
import {Button} from '@/components/ui/button';
type Req={question:string;resolve:(ok:boolean)=>void};
let show:((r:Req)=>void)|null=null;
export function askConfirm(question:string){return new Promise<boolean>(resolve=>{if(!show){resolve(false);return;}show({question,resolve});});}
export function ConfirmHost(){const [req,setReq]=useState<Req|null>(null);useEffect(()=>{show=setReq;return()=>{show=null;};},[]);const done=(ok:boolean)=>{req?.resolve(ok);setReq(null);};
return <Dialog open={!!req} onOpenChange={o=>{if(!o)done(false);}}><DialogContent><DialogHeader><DialogTitle>Confirmar</DialogTitle><DialogDescription>{req?.question}</DialogDescription></DialogHeader><DialogFooter><Button variant="outline" onClick={()=>done(false)}>Não</Button><Button onClick={()=>done(true)}>Sim</Button></DialogFooter></DialogContent></Dialog>;}
