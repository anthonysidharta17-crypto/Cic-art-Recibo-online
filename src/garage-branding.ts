// IDs are the existing CIC ART garage IDs. This is display metadata only.
export const GARAGE_BRANDING:Record<string,{label:string;operator?:string;area:number;lot:string;logo:'a2'|'bless'|'transwolff';prefix:string;order:number}> = {
 'aff892de-051b-4a38-8a23-fea2ae079cc6':{label:'A2 Transportes',area:6,lot:'D9',logo:'a2',prefix:'68',order:0},
 'ee1e2a67-4d13-4d67-8eef-3d92da831be9':{label:'União',operator:'SPTrans · antiga Transwolff',area:6,lot:'D10',logo:'transwolff',prefix:'66',order:1},
 '0de91c58-1b02-4699-93f8-7b5e677531a2':{label:'Olivia',operator:'SPTrans · antiga Transwolff',area:7,lot:'D11',logo:'transwolff',prefix:'78',order:2},
 'ba3326a4-620d-4de0-ab82-cadf20894dd4':{label:'Auto Bless',area:8,lot:'D12',logo:'bless',prefix:'85',order:3},
};
export const orderedGarages=(units:{id:string;name:string}[])=>[...units].sort((a,b)=>(GARAGE_BRANDING[a.id]?.order??99)-(GARAGE_BRANDING[b.id]?.order??99)||a.name.localeCompare(b.name,'pt-BR'));
