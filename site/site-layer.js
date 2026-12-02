/* site-layer : couche de reglages (config publiee + apercu admin local). Aucune donnee n'est envoyee. */
(function(){
var KIND = window.SITE_KIND;
var LS = KIND + "-cfg-preview";
var cfg = window.SITE_CONFIG || {}, prev = null;
try { var p = localStorage.getItem(LS); if (p) prev = JSON.parse(p); } catch (e) {}
if (prev) cfg = prev;
window.__CFG = cfg; window.__CFG_PREVIEW = !!prev; window.__CFG_LS = LS;
window.__rd1 = function(x){ return Math.round(x * 10) / 10; };

function applyCommon(){
  var c = window.__CFG || {}, t = c.text || {}, st = c.style || {};
  var $q = function(s){ return document.querySelector(s); };
  function setText(sel, v){ var el = $q(sel); if (el && v != null && v !== "") el.textContent = v; }
  setText(KIND === "parc" ? ".kicker" : ".owner-kicker", t.kicker);
  setText(".owner-name", t.name);
  setText(KIND === "parc" ? "header h1" : ".project-subtitle-main", t.title);
  setText(KIND === "parc" ? "header .note" : ".project-subtitle-sub", t.note);
  if (t.footer) { var f = $q("footer"); if (f) f.textContent = t.footer; }
  var css = "";
  if (st.accent) css += ":root{--accent:" + st.accent + "!important}";
  if (st.banner === "normal") css += "body.bn-normal{}";
  var hid = ((c.sections || {}).hidden || []);
  hid.forEach(function(id){ css += "#" + id + "{display:none!important}"; });
  if (css) { var s = document.createElement("style"); s.id = "cfgStyle"; s.textContent = css; document.head.appendChild(s); }
  if (st.banner === "normal") document.body.classList.add("bn-normal");
  hid.forEach(function(id){ var a = document.querySelector("#drawer a[data-v='" + id + "']"); if (a) a.style.display = "none"; });
  if (t.announce) {
    var h = $q("header"), d = document.createElement("div");
    d.id = "annonce"; d.textContent = t.announce;
    h.parentNode.insertBefore(d, h.nextSibling);
  }
  if (window.__CFG_PREVIEW) {
    var b = document.createElement("div"); b.id = "apercuBar";
    b.innerHTML = "Apercu admin : tu vois tes changements non publies (visible seulement sur cet appareil). <a href='#' id='apQuit'>Quitter l'apercu</a>";
    document.body.appendChild(b);
    document.getElementById("apQuit").onclick = function(e){ e.preventDefault(); try { localStorage.removeItem(window.__CFG_LS); } catch (x) {} location.reload(); };
  }
}
window.__applyCommon = applyCommon;
document.addEventListener("DOMContentLoaded", function(){
  try { applyCommon(); if (window.__applyKind) window.__applyKind(); } catch (e) { if (window.console) console.error("site-layer", e); }
});
})();

/* ecriture .xlsx mise en forme (sans bibliotheque) : titre, en-tetes colores, colonnes, filtres */
(function(){
var CRC=(function(){var t=[];for(var n=0;n<256;n++){var c=n;for(var k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
function crc32(b){var c=0xFFFFFFFF;for(var i=0;i<b.length;i++)c=CRC[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0}
function zip(files){var enc=new TextEncoder(),out=[],cen=[],off=0;
 function u16(v){return[v&255,(v>>>8)&255]}function u32(v){return[v&255,(v>>>8)&255,(v>>>16)&255,(v>>>24)&255]}
 files.forEach(function(f){var nm=enc.encode(f[0]),d=enc.encode(f[1]),crc=crc32(d);
  var lh=[0x50,0x4b,3,4].concat(u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(crc),u32(d.length),u32(d.length),u16(nm.length),u16(0));
  out.push(new Uint8Array(lh),nm,d);cen.push({nm:nm,crc:crc,len:d.length,off:off});off+=lh.length+nm.length+d.length});
 var cs=off,sz=0;
 cen.forEach(function(c){var h=[0x50,0x4b,1,2].concat(u16(20),u16(20),u16(0x0800),u16(0),u16(0),u16(0x21),u32(c.crc),u32(c.len),u32(c.len),u16(c.nm.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(c.off));out.push(new Uint8Array(h),c.nm);sz+=h.length+c.nm.length});
 out.push(new Uint8Array([0x50,0x4b,5,6].concat(u16(0),u16(0),u16(cen.length),u16(cen.length),u32(sz),u32(cs),u16(0))));
 return new Blob(out,{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
function colL(i){var s="";i++;while(i>0){var m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=Math.floor((i-1)/26)}return s}
function xe(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]}).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,"")}

function chartXml(c){
 var NS='xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
 var cat='<c:cat><c:strRef><c:f>'+xe(c.catRef)+'</c:f><c:strCache><c:ptCount val="'+c.cats.length+'"/>'+c.cats.map(function(v,i){return'<c:pt idx="'+i+'"><c:v>'+xe(v)+'</c:v></c:pt>'}).join("")+'</c:strCache></c:strRef></c:cat>';
 var val='<c:val><c:numRef><c:f>'+xe(c.valRef)+'</c:f><c:numCache><c:formatCode>General</c:formatCode><c:ptCount val="'+c.vals.length+'"/>'+c.vals.map(function(v,i){return v==null?'':'<c:pt idx="'+i+'"><c:v>'+v+'</c:v></c:pt>'}).join("")+'</c:numCache></c:numRef></c:val>';
 var tx='<c:tx><c:strRef><c:f>'+xe(c.nameRef)+'</c:f><c:strCache><c:ptCount val="1"/><c:pt idx="0"><c:v>'+xe(c.name)+'</c:v></c:pt></c:strCache></c:strRef></c:tx>';
 var fillc=function(h){return'<a:solidFill><a:srgbClr val="'+h+'"/></a:solidFill>'};
 var ser,plot;
 if(c.type==="line"){
  ser='<c:ser><c:idx val="0"/><c:order val="0"/>'+tx+'<c:spPr><a:ln w="31750">'+fillc(c.color)+'</a:ln></c:spPr><c:marker><c:symbol val="none"/></c:marker>'+cat+val+'<c:smooth val="0"/></c:ser>';
  plot='<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>'+ser+'<c:marker val="1"/><c:axId val="111"/><c:axId val="222"/></c:lineChart>';
 } else {
  var dpt=(c.colors||[]).map(function(h,i){return'<c:dPt><c:idx val="'+i+'"/><c:invertIfNegative val="0"/><c:bubble3D val="0"/><c:spPr>'+fillc(h)+'</c:spPr></c:dPt>'}).join("");
  ser='<c:ser><c:idx val="0"/><c:order val="0"/>'+tx+'<c:spPr>'+fillc(c.color)+'</c:spPr><c:invertIfNegative val="0"/>'+dpt+cat+val+'</c:ser>';
  plot='<c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>'+ser+'<c:gapWidth val="50"/><c:axId val="111"/><c:axId val="222"/></c:barChart>';
 }
 var ttl=function(t,sz){return'<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:pPr><a:defRPr sz="'+sz+'" b="1"/></a:pPr><a:r><a:rPr lang="fr-FR" sz="'+sz+'" b="1"/><a:t>'+xe(t)+'</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title>'};
 return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace '+NS+'><c:roundedCorners val="0"/><c:chart>'+ttl(c.title,1400)+'<c:autoTitleDeleted val="0"/><c:plotArea><c:layout/>'+plot+
 '<c:catAx><c:axId val="111"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="b"/><c:numFmt formatCode="General" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:txPr><a:bodyPr rot="-2700000"/><a:p><a:pPr><a:defRPr sz="900"/></a:pPr><a:endParaRPr lang="fr-FR"/></a:p></c:txPr><c:crossAx val="222"/><c:crosses val="autoZero"/><c:auto val="1"/><c:lblAlgn val="ctr"/><c:lblOffset val="100"/><c:noMultiLvlLbl val="0"/></c:catAx>'+
 '<c:valAx><c:axId val="222"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="l"/><c:majorGridlines><c:spPr><a:ln w="6350"><a:solidFill><a:srgbClr val="D9D9D9"/></a:solidFill></a:ln></c:spPr></c:majorGridlines>'+ttl(c.yTitle||"",1000)+'<c:numFmt formatCode="#,##0" sourceLinked="0"/><c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/><c:crossAx val="111"/><c:crosses val="autoZero"/><c:crossBetween val="between"/></c:valAx></c:plotArea><c:plotVisOnly val="1"/><c:dispBlanksAs val="gap"/></c:chart></c:chartSpace>'}
function drawingXml(charts){
 return'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'+charts.map(function(c,i){var a=c.anchor;
  return'<xdr:twoCellAnchor><xdr:from><xdr:col>'+a[0]+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+a[1]+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>'+a[2]+'</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>'+a[3]+'</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="'+(i+2)+'" name="Graphique '+(i+1)+'"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" r:id="rId'+(i+1)+'"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>'}).join("")+'</xdr:wsDr>'}
var TH={
 parc:{title:"1F2A5A",head:"2F6FDE",headFont:"FFFFFF",zebra:"F1F5FC",lbl:"E3EAF8",accent:"2F6FDE"},
 fuel:{title:"3A2A10",head:"F59E0B",headFont:"3A2A10",zebra:"FFF7E8",lbl:"FBE8C4",accent:"F59E0B"}};
function build(kind){
 var T=TH[kind]||TH.parc;
 var fonts=['<font><sz val="11"/><name val="Calibri"/></font>',
  '<font><b/><sz val="16"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font>',
  '<font><i/><sz val="10"/><color rgb="FFD6DCEB"/><name val="Calibri"/></font>',
  '<font><b/><sz val="11"/><color rgb="FF'+T.headFont+'"/><name val="Calibri"/></font>',
  '<font><b/><sz val="11"/><name val="Calibri"/></font>',
  '<font><b/><sz val="11"/><color rgb="FF9C0006"/><name val="Calibri"/></font>',
  '<font><b/><sz val="11"/><color rgb="FF9C5700"/><name val="Calibri"/></font>',
  '<font><b/><sz val="11"/><color rgb="FF006100"/><name val="Calibri"/></font>',
  '<font><b/><sz val="11"/><color rgb="FF404040"/><name val="Calibri"/></font>',
  '<font><b/><sz val="11"/><color rgb="FF1F3F7A"/><name val="Calibri"/></font>'];
 function fill(c){return'<fill><patternFill patternType="solid"><fgColor rgb="FF'+c+'"/><bgColor indexed="64"/></patternFill></fill>'}
 var fills=['<fill><patternFill patternType="none"/></fill>','<fill><patternFill patternType="gray125"/></fill>',fill(T.title),fill(T.head),fill(T.zebra),fill("FFC7CE"),fill("FFEB9C"),fill("C6EFCE"),fill("D9D9D9"),fill("BDD7EE"),fill("FFF2CC"),fill("B7E4F0"),fill(T.lbl)];
 var borders=['<border><left/><right/><top/><bottom/><diagonal/></border>','<border><left style="thin"><color rgb="FFC3CBDC"/></left><right style="thin"><color rgb="FFC3CBDC"/></right><top style="thin"><color rgb="FFC3CBDC"/></top><bottom style="thin"><color rgb="FFC3CBDC"/></bottom><diagonal/></border>'];
 var numFmts='<numFmts count="3"><numFmt numFmtId="164" formatCode="#,##0.0"/><numFmt numFmtId="165" formatCode="#,##0"/><numFmt numFmtId="166" formatCode="#,##0.00"/></numFmts>';
 var xfs=[],names={};
 function xf(name,font,fl,bd,nf,al){names[name]=xfs.length;xfs.push('<xf numFmtId="'+nf+'" fontId="'+font+'" fillId="'+fl+'" borderId="'+bd+'" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1"'+(al?' applyAlignment="1"><alignment '+al+'/></xf>':'/>'))}
 xf("def",0,0,0,0);
 xf("title",1,2,0,0,'vertical="center"');xf("sub",2,2,0,0,'vertical="center"');
 xf("head",3,3,1,0,'horizontal="center" vertical="center" wrapText="1"');
 var Z=[0,4];
 [["t",0,'vertical="center"'],["c",0,'horizontal="center" vertical="center"'],["1",164,'vertical="center"'],["0",165,'vertical="center"'],["2",166,'vertical="center"']].forEach(function(b){
  Z.forEach(function(z){var nf=b[1];xf(b[0]+(z?"z":""),0,z?4:0,1,nf,b[2])})});
 [["red",5,5],["orange",6,6],["green",7,7],["grey",8,8],["blue",9,9],["yellow",8,10],["teal",9,11]].forEach(function(s){xf(s[0],s[1],s[2],1,0,'horizontal="center" vertical="center"')});
 xf("lbl",9,12,1,0,'vertical="center"');
 xf("v0",4,0,1,165,'horizontal="right"');xf("v1",4,0,1,164,'horizontal="right"');xf("v2",4,0,1,166,'horizontal="right"');
 xf("tot",4,12,1,0,'vertical="center"');xf("tot1",4,12,1,164,'vertical="center"');xf("tot0",4,12,1,165,'vertical="center"');xf("tot2",4,12,1,166,'vertical="center"');
 var styles='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'+numFmts+'<fonts count="'+fonts.length+'">'+fonts.join("")+'</fonts><fills count="'+fills.length+'">'+fills.join("")+'</fills><borders count="2">'+borders.join("")+'</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="'+xfs.length+'">'+xfs.join("")+'</cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';
 return {names:names,styles:styles};
}
/* sheet: {name,title,sub,head:[..],rows:[[..]],fmt:[t|c|0|1|2 par colonne],widths:[..],freezeCols:n,filter:bool,noHead:bool}
   cellule = valeur ou {v,s:"red|orange|green|grey|blue|yellow|teal|lbl|v0|v1|v2|tot|tot1|..."} ; ligne = {tot:true,cells:[..]} pour une ligne de total */
function sheetXml(sp,N){
 var nc=Math.max(sp.head?sp.head.length:0,sp.rows.reduce(function(m,r){return Math.max(m,(r.cells||r).length)},0),1);
 var x='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>';
 var hr=sp.head?4:3, fz=sp.head&&sp.filter!==false;
 x+='<sheetViews><sheetView workbookViewId="0" showGridLines="0">';
 if(sp.head){var fc=sp.freezeCols||0;x+='<pane '+(fc?'xSplit="'+fc+'" ':'')+'ySplit="'+hr+'" topLeftCell="'+colL(fc)+(hr+1)+'" activePane="'+(fc?'bottomRight':'bottomLeft')+'" state="frozen"/>'}
 x+='</sheetView></sheetViews><sheetFormatPr defaultRowHeight="16"/>';
 x+='<cols>';for(var c=0;c<nc;c++){x+='<col min="'+(c+1)+'" max="'+(c+1)+'" width="'+((sp.widths&&sp.widths[c])||14)+'" customWidth="1"/>'}x+='</cols><sheetData>';
 function cell(ci,ri,v,sname){var ref=colL(ci)+(ri),s=N[sname];
  if(v==null||v==="")return'<c r="'+ref+'" s="'+s+'"/>';
  if(typeof v==="number"&&isFinite(v))return'<c r="'+ref+'" s="'+s+'"><v>'+v+'</v></c>';
  return'<c r="'+ref+'" s="'+s+'" t="inlineStr"><is><t xml:space="preserve">'+xe(v)+'</t></is></c>'}
 function fillRow(ri,ht,name){var h='<row r="'+ri+'" ht="'+ht+'" customHeight="1">';for(var c=0;c<nc;c++)h+='<c r="'+colL(c)+ri+'" s="'+N[name]+'"/>';return h}
 var t=fillRow(1,34,"title");t=t.replace('<c r="A1" s="'+N.title+'"/>','<c r="A1" s="'+N.title+'" t="inlineStr"><is><t>'+xe(sp.title)+'</t></is></c>');x+=t+'</row>';
 var s2=fillRow(2,20,"sub");s2=s2.replace('<c r="A2" s="'+N.sub+'"/>','<c r="A2" s="'+N.sub+'" t="inlineStr"><is><t>'+xe(sp.sub||"")+'</t></is></c>');x+=s2+'</row>';
 x+='<row r="3" ht="6" customHeight="1"/>';
 var ri=3;
 if(sp.head){ri=4;x+='<row r="4" ht="34" customHeight="1">';sp.head.forEach(function(h,ci){x+=cell(ci,4,h,"head")});x+='</row>'}
 sp.rows.forEach(function(r,i){ri++;var tot=!Array.isArray(r)&&r.tot,cells=Array.isArray(r)?r:r.cells;x+='<row r="'+ri+'">';
  for(var ci=0;ci<nc;ci++){var v=cells[ci],sn,f=(sp.fmt&&sp.fmt[ci])||"t";
   if(v&&typeof v==="object"){sn=v.s;v=v.v}
   else if(tot){sn=f==="t"||f==="c"?"tot":"tot"+f}
   else sn=f+(i%2?"z":"");
   x+=cell(ci,ri,v,sn)}
  x+='</row>'});
 x+='</sheetData>';
 if(fz&&sp.rows.length)x+='<autoFilter ref="A4:'+colL(nc-1)+(4+sp.rows.length)+'"/>';
 x+='<mergeCells count="2"><mergeCell ref="A1:'+colL(nc-1)+'1"/><mergeCell ref="A2:'+colL(nc-1)+'2"/></mergeCells>';
 x+='<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="0"/>'+(sp.charts&&sp.charts.length?'<drawing r:id="rId1"/>':"")+'</worksheet>';
 return x}
window.__xlsxStyled=function(kind,sheets,filename){
 var B=build(kind),N=B.names,H='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
 var files=[["[Content_Types].xml",H+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map(function(s,i){return'<Override PartName="/xl/worksheets/sheet'+(i+1)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'}).join("")+'</Types>'],
 ["_rels/.rels",H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'],
 ["xl/workbook.xml",H+'<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheets.map(function(s,i){return'<sheet name="'+xe(s.name)+'" sheetId="'+(i+1)+'" r:id="rId'+(i+1)+'"/>'}).join("")+'</sheets></workbook>'],
 ["xl/_rels/workbook.xml.rels",H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map(function(s,i){return'<Relationship Id="rId'+(i+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet'+(i+1)+'.xml"/>'}).join("")+'<Relationship Id="rId'+(sheets.length+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>'],
 ["xl/styles.xml",B.styles]];
 var nch=0,dn=0;
 sheets.forEach(function(s,i){files.push(["xl/worksheets/sheet"+(i+1)+".xml",sheetXml(s,N)]);
  if(s.charts&&s.charts.length){dn++;var first=nch+1;
   files.push(["xl/worksheets/_rels/sheet"+(i+1)+".xml.rels",H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawing'+dn+'.xml"/></Relationships>']);
   files.push(["xl/drawings/drawing"+dn+".xml",drawingXml(s.charts)]);
   files.push(["xl/drawings/_rels/drawing"+dn+".xml.rels",H+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+s.charts.map(function(c,k){return'<Relationship Id="rId'+(k+1)+'" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart'+(first+k)+'.xml"/>'}).join("")+'</Relationships>']);
   s.charts.forEach(function(c){nch++;files.push(["xl/charts/chart"+nch+".xml",chartXml(c)])});
   files[0][1]=files[0][1].replace('</Types>','<Override PartName="/xl/drawings/drawing'+dn+'.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/>'+s.charts.map(function(c,k){return'<Override PartName="/xl/charts/chart'+(first+k)+'.xml" ContentType="application/vnd.openxmlformats-officedocument.drawingml.chart+xml"/>'}).join("")+'</Types>')}});
 var blob=zip(files);window.__lastXlsx=blob;
 var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();
 setTimeout(function(){URL.revokeObjectURL(a.href);a.remove()},1500);return blob};
})();

(function(){
var CFG = window.__CFG || {}, R1 = window.__rd1;
var TOL = {Camion: 15, Tombereau: 15, "Groupe electrogene": 15};
function statutOf(e){
  var tol = TOL[e.type] || 12;
  if (e.ecart == null) return e.statut;
  return e.ecart > tol * 2 ? "ANORMAL" : (e.ecart > tol ? "ELEVE" : "OK");
}
window.__SITE_DATA_HOOK = function(D){
  try {
    var c = CFG.fuel || {}, M = D.m, K = D.k, E = c.engins || {}, ADD = c.add || [];
    var prixOrig = K.litres_totaux ? K.cout_estime / K.litres_totaux : 0;
    if (!Object.keys(E).length && !ADD.length && !c.prix) return D;
    var gone = {}, out = [];
    M.engins.forEach(function(e){
      var o = E[e.code];
      if (!o) { out.push(e); return; }
      if (o.del) { gone[e.code] = 1; return; }
      if (o.chantier != null) e.chantier = o.chantier;
      if (o.type) e.type = o.type;
      if (o.cpt && o.cpt !== e.cpt) { e.cpt = o.cpt; }
      if (o.ref !== "" && o.ref != null && Number(o.ref) !== e.ref) {
        e.ref = Number(o.ref);
        e.ecart = (e.conso != null && e.ref > 0) ? R1((e.conso - e.ref) / e.ref * 100) : null;
        e.statut = statutOf(e);
      }
      out.push(e);
    });
    ADD.forEach(function(a){
      if (!a.code) return;
      var u = Number(a.unites) || 0, l = Number(a.litres) || 0, km = a.cpt === "km";
      var e = {code: a.code, type: a.type || "Camion", chantier: a.chantier || "", cpt: km ? "km" : "h", ref: Number(a.ref) || null,
        litres: l, unites: u, conso: u > 0 ? R1(km ? l / u * 100 : l / u) : null, ecart: null, statut: "OK", nbSig: 0, compte: {}, jours: []};
      if (e.conso != null && e.ref) e.ecart = R1((e.conso - e.ref) / e.ref * 100);
      e.statut = statutOf(e); out.push(e);
    });
    M.engins = out;
    M.anomalies = (M.anomalies || []).filter(function(a){ return !gone[a.engin]; });
    var L = 0, sh = 0, nh = 0, sk = 0, nk = 0;
    out.forEach(function(e){
      L += e.litres || 0;
      if (e.conso != null) { if (e.cpt === "km") { sk += e.conso; nk++; } else { sh += e.conso; nh++; } }
    });
    K.nb_engins = out.length; K.litres_totaux = Math.round(L * 10) / 10; K.nb_signalements = M.anomalies.length;
    K.conso_moy_h = nh ? R1(sh / nh) : null; K.conso_moy_km = nk ? R1(sk / nk) : null;
    var prix = Number(c.prix) || prixOrig;
    K.cout_estime = Math.round(L * prix);
  } catch (err) { if (window.console) console.error("site-layer data", err); }
  return D;
};
})();

(function(){
function $(id){ return document.getElementById(id); }
function esc(s){ return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
window.__applyKind = function(){
  var st = document.createElement("style"); st.textContent = window.FUEL_UI_CSS; document.head.appendChild(st);
  var c = (window.__CFG || {}).fuel || {};
  if (c.seuil != null && c.seuil !== "" && $("threshold")) $("threshold").value = c.seuil;
  if (c.critique != null && c.critique !== "" && $("critique")) $("critique").value = c.critique;
  // machines a revoir sur la vue d'exemple
  var M = window.M, box = $("secTopMach");
  if (M && box) {
    var l = M.engins.filter(function(e){ return e.nbSig > 0; }).sort(function(a, b){ return b.nbSig - a.nbSig; }).slice(0, 5);
    var h = "<h2>Machines avec un ecart de consommation a verifier</h2>";
    if (!l.length) h += "<p class='note'>Aucune machine a verifier.</p>";
    l.forEach(function(e){
      var u = e.cpt === "km" ? "L/100 km" : "L/h", ecart = e.ecart == null ? "" : " , ecart " + (e.ecart > 0 ? "+" : "") + e.ecart + " % vs reference";
      h += "<div class='alm " + (e.statut === "ANORMAL" ? "r" : "o") + "'><b>" + esc(e.code) + "</b><span class='sp'>" + e.nbSig + " signalements sur la periode, conso " + e.conso + " " + u + " (reference " + e.ref + ")" + ecart + "</span><button type='button' data-code='" + esc(e.code) + "'>Voir les details</button></div>";
    });
    box.innerHTML = h;
    box.addEventListener("click", function(ev){
      var b = ev.target.closest("button[data-code]"); if (!b) return;
      var f = $("fCode"); f.value = b.getAttribute("data-code"); f.dispatchEvent(new Event("input", {bubbles: true}));
      var t = $("tableau"); if (t && t.scrollIntoView) t.scrollIntoView({behavior: "smooth", block: "start"});
    });
  }
};
window.FUEL_UI_CSS = "";
})();
(function(){
function go(){var b=document.getElementById("dlBtn");if(b)b.click()}
function init(){
  var t=document.getElementById("dlTop"),f=document.getElementById("dlFloat");
  if(!t||!f)return;
  t.onclick=go;f.onclick=go;
  setInterval(function(){var b=document.getElementById("dlBtn"),on=!!(b&&b.offsetParent!==null);t.hidden=!on;f.hidden=!on},400);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
(function(){
var IC={ov:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 im:'<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',fa:'<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',co:'<path d="M3 3v18h18"/><path d="M7 15l4-5 3 3 5-7"/>',pa:'<rect x="2" y="8" width="13" height="8" rx="1"/><path d="M15 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="18" cy="18" r="2"/>',
 al:'<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',qu:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
 ex:'<path d="M12 3v12M7 8l5-5 5 5M4 20h16"/>',pr:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',ch:'<path d="M15 6l-6 6 6 6"/>'};
function svg(k){return'<svg viewBox="0 0 24 24">'+IC[k]+'</svg>'}
var ITEMS=[['ov',"Vue d'ensemble"],['im','Importer Excel'],['co','Suivi consommation'],['fa','Analyse par facture'],['pa','Parc matériel'],['al','Alertes & anomalies'],['qu','Qualité des données'],['ex','Export & rapports'],['pr','Paramètres']];
function $(i){return document.getElementById(i)}
function vis(e){return e&&e.offsetParent!==null}
function byHead(re,root){var hs=(root||document).querySelectorAll('h2');for(var i=0;i<hs.length;i++){if(vis(hs[i])&&re.test(hs[i].textContent))return hs[i].closest('.result-section,.section,.importbox')||hs[i]}return null}
var post=function(){var o=$('analysisResults');return vis(o)};
var TG={
 ov:function(){return document.body},
 im:function(){return $('importBox')},
 co:function(){return post()?($('resFill')||$('resMach')):$('secTable')},
 fa:function(){return post()?$('resFact'):$('importBox')},
 pa:function(){return post()?($('resMach')):$('secTop')},
 al:function(){return post()?byHead(/Machines avec/,$('analysisResults')):$('secTopMach')},
 qu:function(){return post()?($('resExtra')||$('resFill')):$('secAno')},
 ex:function(){return post()?($('totBox')):$('importBox')},
 pr:function(){return $('reglages')}};
function target(k){try{return TG[k]()||$('importBox')}catch(e){return $('importBox')}}
function go(k){
  if(k==='pr'){var d=$('reglages');if(d)d.open=true}
  var t=target(k);
  if(k==='ov'){window.scrollTo({top:0,behavior:'smooth'})}
  else if(t){var y=t.getBoundingClientRect().top+window.pageYOffset-(window.innerWidth<=860?66:14);window.scrollTo({top:y,behavior:'smooth'})}
  if(window.innerWidth<=860)document.body.classList.remove('sbo');
  mark(k)}
var cur=null;
function mark(k){cur=k;Array.prototype.forEach.call(document.querySelectorAll('#sb a.it'),function(a){a.classList.toggle('on',a.dataset.k===k)})}
function onScroll(){var y=window.pageYOffset,best='ov';if(y>80){ITEMS.forEach(function(it){var k=it[0];if(k==='ov'||k==='pr')return;var t=target(k);if(t&&vis(t)){var top=t.getBoundingClientRect().top;if(top<=window.innerHeight*0.35)best=k}})}
  if(best!==cur)mark(best)}
function build(){
  if($('sb'))return;
  var nav=document.createElement('nav');nav.id='sb';
  nav.innerHTML='<div class="brand"><div class="logo">FT</div><div class="bt"><b>FUEL TRACK</b><small>Industrial analytics</small></div></div><div class="grp">ANALYSE</div>'+
   ITEMS.slice(0,8).map(function(it){return'<a class="it" data-k="'+it[0]+'" title="'+it[1].replace(/&/g,'&amp;')+'">'+svg(it[0])+'<span>'+it[1].replace(/&/g,'&amp;')+'</span></a>'}).join('')+
   '<div class="grp">PRÉFÉRENCES</div><a class="it" data-k="pr" title="Paramètres">'+svg('pr')+'<span>Paramètres</span></a><div class="sp"></div>'+
   '<button id="sbT" type="button" title="Réduire / agrandir le menu">'+svg('ch')+'<span>Réduire</span></button>'+
   '<div class="me"><div class="logo">RF</div><div><b>Rachid Fadili</b><small>Projet personnel</small></div></div>';
  document.body.appendChild(nav);
  var m=document.createElement('button');m.id='sbM';m.type='button';m.setAttribute('aria-label','Menu');m.innerHTML='<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';document.body.appendChild(m);
  var o=document.createElement('div');o.id='sbO';document.body.appendChild(o);
  try{if(localStorage.getItem('fuel-sbc')==='1')document.body.classList.add('sbc')}catch(e){}
  nav.addEventListener('click',function(e){var a=e.target.closest('a.it');if(a)go(a.dataset.k)});
  $('sbT').onclick=function(){var c=document.body.classList.toggle('sbc');try{localStorage.setItem('fuel-sbc',c?'1':'0')}catch(e){}};
  m.onclick=function(){document.body.classList.toggle('sbo')};o.onclick=function(){document.body.classList.remove('sbo')};
  window.addEventListener('scroll',onScroll,{passive:true});mark('ov');
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();

window.FUEL_UI_CSS="@font-face{font-family:'Inter';font-style:normal;font-weight:100 900;font-display:swap;src:url(\"fonts/inter-latin-var.woff2\") format(\"woff2\")}\nbody,button,input,select,textarea{font-family:'Inter',system-ui,-apple-system,\"Segoe UI\",Roboto,sans-serif!important}\nsvg text{font-family:'Inter',system-ui,sans-serif}\nheader{padding:38px 24px 30px!important;text-align:center;background:radial-gradient(90% 170% at 50% -70%,rgba(255,176,32,.17),rgba(255,176,32,0) 62%),linear-gradient(180deg,#17191d 0%,#101215 100%)!important;border:1px solid #2c3036}\n.owner-kicker{margin-bottom:6px!important;padding-left:.3em;text-shadow:none!important}\n.owner-title{margin-bottom:6px!important}\n.owner-name{padding-bottom:8px!important;text-shadow:none!important;border-bottom-width:3px!important}\n.project-subtitle{margin:8px 0 2px!important}\n.project-subtitle-main{display:block;font-size:clamp(22px,4.4vw,32px);font-weight:800;color:#f5f6f8;line-height:1.15}\n.project-subtitle-sub{display:block;font-size:14px;font-weight:500;color:#a4abb5;margin-top:2px}\n.note,.compte,.sous{color:#c9bb9c}\n.importbox{margin-top:14px!important;border-color:#2e333a!important}\n.importrow button#analyseBtn,.importrow button#dlTop{background:#f5f6f8!important;color:#101215!important;font-size:16px;font-weight:700;padding:12px 22px!important;border:0!important;border-radius:10px;box-shadow:0 2px 10px rgba(0,0,0,.35);cursor:pointer;display:inline-flex;align-items:center;gap:9px}\n.importrow button#analyseBtn::before{content:\"\";width:9px;height:9px;border-radius:50%;background:#ffb020;flex:0 0 9px}\n.importrow button#dlTop::before{content:\"\";width:9px;height:9px;border-radius:50%;background:#22c55e;flex:0 0 9px}\n.importrow button.sec{background:transparent!important;color:#d7dbe1!important;border:1px solid #3a3f47!important;font-weight:600;padding:10px 14px}\ndetails.reglages{margin-top:12px;border:1px solid #3a3f47;border-radius:8px;padding:8px 12px;background:#14161a}\ndetails.reglages summary{cursor:pointer;color:#fde68a;font-weight:600;font-size:14px}\ndetails.reglages .importrow{margin-top:10px}\n.chip.rouge::before,.chip.orange::before{content:\"\\26A0\\00a0\"}\n.resultcard.c-rouge strong::before,.resultcard.c-orange strong::before{content:\"\\26A0\\00a0\";font-size:.7em}\n.alm{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;padding:10px 12px;border-radius:9px;margin:6px 0;background:#2a1f0e;border:1px solid #3a3f47;font-size:13px}\n.alm.r{border-color:#ef4444;background:#2d1414}.alm.o{border-color:#fb923c}\n.alm b{font-size:15px;color:#fff}\n.alm .sp{flex:1 1 220px;color:#e5d9bf}\n.alm button,.morebtn,.restorebtn{padding:7px 12px;border-radius:7px;border:1px solid #3a3f47!important;background:#101215!important;color:#e5e8ec!important;cursor:pointer;font-weight:600}\n.sumgrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:10px;margin:8px 0 10px}\n.sumgrid .resultcard strong{font-size:clamp(20px,5vw,28px)}\n#annonce{margin:10px 22px 0;padding:10px 14px;border-radius:10px;background:#3b2a05;border:1px solid #ffb020;color:#fde68a;font-size:14px}\n#apercuBar{position:fixed;left:0;right:0;bottom:0;z-index:200;background:#7c2d12;color:#fff;font-size:13px;padding:8px 14px;text-align:center}\n#apercuBar a{color:#fde68a;font-weight:700;margin-left:8px}\n.badge-demo{display:none!important}\n#annonce{margin-bottom:12px}\n#dlFloat{position:fixed;right:18px;bottom:18px;z-index:50;background:#f5f6f8;color:#101215;font:700 16px 'Inter',system-ui,sans-serif;border:1px solid #2c3036;border-radius:14px;padding:14px 22px;box-shadow:0 6px 24px rgba(0,0,0,.5);cursor:pointer;display:flex;align-items:center;gap:10px}\n#dlFloat::before{content:\"\";width:10px;height:10px;border-radius:50%;background:#22c55e;flex:0 0 10px}\n#dlFloat[hidden],#dlTop[hidden]{display:none!important}\n#apercuBar~#dlFloat{bottom:60px}\n@media(max-width:600px){#dlFloat{left:12px;right:12px;bottom:12px;text-align:center;padding:16px 10px}}\n[hidden]{display:none!important}#restoreDemo{display:none!important}\n.chtt{margin:18px 0 6px;font-size:15px;color:#fde68a}#chartsBox svg{background:rgba(0,0,0,.18);border-radius:10px}\n/* ===== Graphite Amber : menu lateral + animations ===== */\nbody{padding-left:calc(var(--sbw,244px) + 18px);transition:padding-left .25s ease}\nbody.sbc{--sbw:76px}\n#sb{position:fixed;left:0;top:0;bottom:0;width:var(--sbw,244px);background:#191b1f;border-right:1px solid #2c3036;z-index:60;display:flex;flex-direction:column;padding:14px 10px;transition:width .25s ease,transform .25s ease;overflow:hidden}\n#sb .brand{display:flex;align-items:center;gap:10px;padding:4px 6px 14px;border-bottom:1px solid #2c3036;margin-bottom:12px;white-space:nowrap}\n#sb .logo{flex:0 0 36px;height:36px;border-radius:9px;background:#ffb020;color:#101215;display:grid;place-items:center;font-weight:900;font-size:15px}\n#sb .bt b{display:block;font-size:15px;letter-spacing:.04em;color:#f5f6f8}\n#sb .bt small{display:block;font-size:10px;letter-spacing:.14em;color:#a4abb5;text-transform:uppercase}\n#sb .grp{font-size:10px;letter-spacing:.16em;color:#7c838d;margin:10px 8px 6px;white-space:nowrap}\n#sb a.it{display:flex;align-items:center;gap:12px;padding:10px 10px;border-radius:9px;color:#d7dbe1;text-decoration:none;font-size:14px;white-space:nowrap;cursor:pointer;border-left:3px solid transparent;transition:background .18s,color .18s,transform .18s}\n#sb a.it svg{flex:0 0 20px;width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}\n#sb a.it:hover{background:#23262c;color:#fff;transform:translateX(2px)}\n#sb a.it.on{background:linear-gradient(90deg,#ffb020,#e89b0d);color:#101215;font-weight:700;border-left-color:#fff3d1}\n#sb .sp{flex:1}\n#sb .me{display:flex;align-items:center;gap:10px;padding:10px 6px 2px;border-top:1px solid #2c3036;white-space:nowrap}\n#sb .me .logo{flex:0 0 32px;width:32px;min-width:32px;height:32px;font-size:12px;border-radius:50%;overflow:hidden}\n#sb .me b{display:block;font-size:13px;color:#f5f6f8}#sb .me small{font-size:11px;color:#a4abb5}\n#sbT{background:transparent;border:1px solid #2c3036;color:#d7dbe1;border-radius:8px;padding:7px;cursor:pointer;margin:8px 0 2px;display:flex;align-items:center;gap:10px;font:inherit;font-size:13px;white-space:nowrap}\n#sbT:hover{background:#23262c}\n#sbT svg{width:18px;height:18px;stroke:currentColor;fill:none;stroke-width:2;transition:transform .25s}\nbody.sbc #sbT svg{transform:rotate(180deg)}\nbody.sbc #sb .bt,body.sbc #sb .grp,body.sbc #sb a.it span,body.sbc #sb .me div,body.sbc #sbT span{display:none}\nbody.sbc #sb a.it{justify-content:center;padding:10px 0}\n#sbM{display:none}\n#sbO{display:none}\n.section,.result-section,.importbox,.carte,.resultcard{animation:fadeUp .4s ease both}\n.carte,.resultcard,.importbox button{transition:transform .18s ease,box-shadow .18s ease}\n.carte:hover,.resultcard:hover{transform:translateY(-2px);box-shadow:0 6px 18px rgba(0,0,0,.35)}\n@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}\nhtml{scroll-behavior:smooth}\n@media(max-width:860px){\n body{padding-left:12px!important;padding-top:58px}\n #sb{transform:translateX(-100%);width:260px;--sbw:260px}\n body.sbo #sb{transform:none}\n body.sbc #sb .bt,body.sbc #sb .grp,body.sbc #sb a.it span,body.sbc #sb .me div,body.sbc #sbT span{display:revert}\n body.sbc #sb a.it{justify-content:flex-start;padding:10px}\n #sbT{display:none}\n #sbM{display:grid;position:fixed;left:12px;top:10px;z-index:70;width:42px;height:42px;border-radius:11px;background:#191b1f;border:1px solid #3a3f47;place-items:center;cursor:pointer;color:#ffb020}\n #sbM svg{width:22px;height:22px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round}\n body.sbo #sbM{display:none}\n body.sbo #sbO{display:block;position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:55}\n}\n";
