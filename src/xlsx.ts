// Gera um .xlsx simples (zip sem compressão). Tudo é texto, para preservar zeros à esquerda.
const enc=new TextEncoder();
const crc=(d:Uint8Array)=>{let c=~0;for(const b of d){c^=b;for(let k=0;k<8;k++)c=(c>>>1)^(0xedb88320&-(c&1))}return ~c>>>0};
const esc=(s:string)=>s.replace(/[^\t\n\r\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function zip(files:[string,string][]){const parts:Uint8Array[]=[],dir:Uint8Array[]=[];let offset=0;
 for(const [name,text] of files){const n=enc.encode(name),d=enc.encode(text),sum=crc(d);
  const head=(size:number,sig:number)=>{const b=new Uint8Array(size+n.length),v=new DataView(b.buffer);v.setUint32(0,sig,true);b.set(n,size);return {b,v}};
  const l=head(30,0x04034b50),c=head(46,0x02014b50);
  for(const [h,o] of [[l,0],[c,2]] as const){h.v.setUint16(4+o,20,true);h.v.setUint16(12+o,33,true);h.v.setUint32(14+o,sum,true);h.v.setUint32(18+o,d.length,true);h.v.setUint32(22+o,d.length,true);h.v.setUint16(26+o,n.length,true)}
  c.v.setUint16(4,20,true);c.v.setUint32(42,offset,true);parts.push(l.b,d);dir.push(c.b);offset+=l.b.length+d.length}
 const end=new Uint8Array(22),v=new DataView(end.buffer);v.setUint32(0,0x06054b50,true);v.setUint16(8,files.length,true);v.setUint16(10,files.length,true);v.setUint32(12,dir.reduce((s,x)=>s+x.length,0),true);v.setUint32(16,offset,true);
 return new Blob([...parts,...dir,end] as BlobPart[],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})}
export type Cell=string|number|{v:number|string,f?:string,s?:number}; // s: 1 dinheiro, 2 negrito, 3 dinheiro em negrito
export type Sheet={name:string,widths:number[],rows:Cell[][]};
const cell=(c:Cell)=>{const o=typeof c==='object'?c:{v:c},s=o.s?` s="${o.s}"`:'';
 if(o.f)return `<c${s}><f>${esc(o.f)}</f><v>${o.v}</v></c>`;
 return typeof o.v==='number'?`<c${s}><v>${o.v}</v></c>`:`<c${s} t="inlineStr"><is><t xml:space="preserve">${esc(o.v)}</t></is></c>`};
export function xlsx(sheets:Sheet[]){const ns='http://schemas.openxmlformats.org/',main=ns+'spreadsheetml/2006/main',rel=ns+'officeDocument/2006/relationships',pkg=ns+'package/2006/',ct='application/vnd.openxmlformats-officedocument.spreadsheetml.';
 const each=(f:(s:Sheet,n:number)=>string)=>sheets.map((s,i)=>f(s,i+1)).join('');
 return zip([['[Content_Types].xml',`<Types xmlns="${pkg}content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ct}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${ct}styles+xml"/>${each((_,n)=>`<Override PartName="/xl/worksheets/sheet${n}.xml" ContentType="${ct}worksheet+xml"/>`)}</Types>`],
  ['_rels/.rels',`<Relationships xmlns="${pkg}relationships"><Relationship Id="r1" Type="${rel}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
  ['xl/workbook.xml',`<workbook xmlns="${main}" xmlns:r="${rel}"><sheets>${each((s,n)=>`<sheet name="${esc(s.name)}" sheetId="${n}" r:id="r${n}"/>`)}</sheets></workbook>`],
  ['xl/_rels/workbook.xml.rels',`<Relationships xmlns="${pkg}relationships">${each((_,n)=>`<Relationship Id="r${n}" Type="${rel}/worksheet" Target="worksheets/sheet${n}.xml"/>`)}<Relationship Id="st" Type="${rel}/styles" Target="styles.xml"/></Relationships>`],
  ['xl/styles.xml',`<styleSheet xmlns="${main}"><numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;R$&quot; #,##0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="4"><xf/><xf numFmtId="164" applyNumberFormat="1"/><xf fontId="1" applyFont="1"/><xf numFmtId="164" fontId="1" applyNumberFormat="1" applyFont="1"/></cellXfs></styleSheet>`],
  ...sheets.map((s,i):[string,string]=>[`xl/worksheets/sheet${i+1}.xml`,`<worksheet xmlns="${main}"><cols>${s.widths.map((w,j)=>`<col min="${j+1}" max="${j+1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map(r=>'<row>'+r.map(cell).join('')+'</row>').join('')}</sheetData></worksheet>`])])}
