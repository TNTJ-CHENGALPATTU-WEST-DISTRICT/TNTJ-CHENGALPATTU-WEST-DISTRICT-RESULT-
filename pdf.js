/* Single-page A4 PDF generated from a high-resolution canvas; no remote library. */
"use strict";
(() => {
  const encoder = new TextEncoder();
  function pdfFromJpeg(jpeg,w,h) {
    const chunks=[],offsets=[0];let length=0;
    function push(v){const b=typeof v==="string"?encoder.encode(v):v;chunks.push(b);length+=b.length;}
    function object(n,body){offsets[n]=length;push(n+" 0 obj\n"+body+"\nendobj\n");}
    push("%PDF-1.4\n% high resolution marksheet\n");
    object(1,"<< /Type /Catalog /Pages 2 0 R >>");
    object(2,"<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    object(3,"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
    offsets[4]=length;push("4 0 obj\n<< /Type /XObject /Subtype /Image /Width "+w+" /Height "+h+" /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length "+jpeg.length+" >>\nstream\n");push(jpeg);push("\nendstream\nendobj\n");
    const stream="q\n595.28 0 0 841.89 0 0 cm\n/Im0 Do\nQ\n";
    object(5,"<< /Length "+encoder.encode(stream).length+" >>\nstream\n"+stream+"endstream");
    const xref=length;push("xref\n0 6\n0000000000 65535 f \n");
    for(let i=1;i<=5;i++)push(String(offsets[i]).padStart(10,"0")+" 00000 n \n");
    push("trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n"+xref+"\n%%EOF");
    return new Blob(chunks,{type:"application/pdf"});
  }
  function loadImage(src){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src;});}
  function value(v){return v===null||v===undefined?"—":String(v);}
  window.downloadMarksheet=async function(entry,examTitle,demo){
    await document.fonts.ready;
    try{await document.fonts.load('700 17px NotoTamil');await document.fonts.load('400 15px NotoTamil');}catch(_){}
    const canvas=document.createElement("canvas"),W=595,H=842,S=3;
    canvas.width=W*S;canvas.height=H*S;
    const ctx=canvas.getContext("2d");ctx.scale(S,S);
    const green="#084d38",dark="#1d3027",muted="#607269",gold="#c6a652";
    const txt=(s,x,y,size=12,bold=false,color=dark,align="left",family=(/[\u0B80-\u0BFF]/.test(value(s))?'NotoTamil,Arial,sans-serif':'Arial,sans-serif'))=>{
      ctx.font=(bold?"700 ":"400 ")+size+"px "+family;ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline="alphabetic";ctx.fillText(value(s),x,y);
    };
    const line=(x1,y1,x2,y2,color="#d4dfd5",width=1)=>{ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();};
    const box=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);};
    const fitted=(s,x,y,width,max,bold=true,color=dark,align="left")=>{
      let size=max;const family=/[\u0B80-\u0BFF]/.test(value(s))?"NotoTamil,Arial,sans-serif":"Arial,sans-serif";ctx.font=(bold?"700 ":"400 ")+size+"px "+family;
      while(ctx.measureText(value(s)).width>width && size>8){size-=.5;ctx.font=(bold?"700 ":"400 ")+size+"px "+family;}
      txt(s,x,y,size,bold,color,align);
    };
    box(0,0,W,H,"#ffffff");ctx.strokeStyle=green;ctx.lineWidth=2;ctx.strokeRect(21,21,W-42,H-42);ctx.strokeStyle=gold;ctx.lineWidth=.6;ctx.strokeRect(27,27,W-54,H-54);
    box(27,27,W-54,4,green);box(205,27,185,4,gold);
    const bismillah=await loadImage("bismillah.png");ctx.drawImage(bismillah,W/2-102,37,204,37);
    const logo=await loadImage("madrasa-logo.webp");
    ctx.save();ctx.beginPath();ctx.arc(W/2,118,40,0,Math.PI*2);ctx.clip();ctx.drawImage(logo,290,161,995,995,W/2-40,78,80,80);ctx.restore();
    txt("தமிழ்நாடு தவ்ஹீத் ஜமாஅத்",W/2,176,17,true,green,"center","NotoTamil,Arial,sans-serif");
    txt("TAMIL NADU THOWHEED JAMATH",W/2,194,12,true,dark,"center");
    txt("CHENGALPATTU WEST DISTRICT",W/2,211,11,true,dark,"center");
    txt("DARUTH THOWHEED MADRASA",W/2,227,11,true,muted,"center");
    line(54,241,W-54,241,gold,.8);
    txt("EXAMINATION MARKSHEET",W/2,269,23,true,green,"center");
    fitted(examTitle.toUpperCase(),W/2,290,480,14,true,dark,"center");
    txt("ACADEMIC YEAR "+value(entry.academicYear),W/2,308,11,false,muted,"center");
    if(demo)txt("DEMO — NOT AN OFFICIAL RESULT",W/2,326,10,true,"#a05c0d","center");
    const left=49,right=W-49,mid=298;const y0=350;
    const fields=[["STUDENT NAME",entry.name, left,y0,228],["REGISTER NUMBER",entry.register,mid,y0,248],["BRANCH",entry.branch,left,y0+52,228],["YEAR",entry.year,mid,y0+52,248]];
    for(const [label,v,x,y,width] of fields){txt(label,x,y,10,true,muted);fitted(v,x,y+20,width,15,true);line(x,y+29,x+width,y+29);}
    const ty=453, c1=340,c2=442;box(left,ty,right-left,33,green);txt("SUBJECT",left+13,ty+21,11,true,"#fff");
    txt("MARKS OBTAINED",(c1+c2)/2,ty+21,9.5,true,"#fff","center");txt("MAX. MARKS",(c2+right)/2,ty+21,9.5,true,"#fff","center");
    const row=(y,h,label,sub,obt,max,fill,bold=false)=>{
      box(left,y,right-left,h,fill);line(left,y+h,right,y+h);
      line(c1,y,c1,y+h);line(c2,y,c2,y+h);
      txt(label,left+13,y+(sub?20:27),bold?15:13,bold,dark);
      if(sub)txt(sub,left+13,y+36,10,false,muted);
      txt(obt,(c1+c2)/2,y+h/2+5,bold?18:14,true,bold?green:dark,"center");
      txt(max,(c2+right)/2,y+h/2+5,bold?18:14,true,bold?green:dark,"center");
    };
    row(ty+33,49,"Islamic Basic Knowledge","(Theory)",value(entry.theory),value(entry.theoryMax),"#fff");
    row(ty+82,43,"Internal Mark","",value(entry.internal),value(entry.internalMax),"#f6f8f4");
    row(ty+125,48,"TOTAL MARK","",value(entry.total),value(entry.totalMax),"#e4eedf",true);
    ctx.strokeStyle="#cfdbd0";ctx.lineWidth=.8;ctx.strokeRect(left,ty,right-left,173);
    if(entry.state==="ABSENT")txt("ABSENT (AAA)",W/2,648,12,true,"#80531b","center");
    line(66,718,253,718,"#3a4e41",.8);line(342,718,529,718,"#3a4e41",.8);
    txt("District Madarasa Co-ordinator",160,736,10.5,true,dark,"center");txt("District President",435,736,11,true,dark,"center");
    txt("Signature",160,751,10,false,muted,"center");txt("Signature",435,751,10,false,muted,"center");
    txt("This is a computer-generated examination marksheet.",W/2,787,10,false,muted,"center");
    const jpg=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error("PDF image failed")),"image/jpeg",.95));
    const pdf=pdfFromJpeg(new Uint8Array(await jpg.arrayBuffer()),canvas.width,canvas.height);
    const url=URL.createObjectURL(pdf),link=document.createElement("a");link.href=url;
    link.download=(demo?"DEMO_":"")+"Madrasa_Marksheet_"+entry.register.replace(/[^A-Za-z0-9_-]/g,"_")+"_"+entry.exam+".pdf";
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
  };
})();
