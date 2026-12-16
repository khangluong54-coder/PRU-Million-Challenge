/* Local QR encoder for URL sharing: QR Model 2, version 5-L, byte mode, mask 0.
   QR version 5-L supports up to 106 UTF-8 bytes. No request leaves the browser. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.PruQR=api;})(typeof globalThis==='object'?globalThis:this,function(){
  'use strict';
  const SIZE=37, DATA=108, ECC=26;
  function multiply(x,y){let z=0;for(let i=7;i>=0;i--){z=(z<<1)^((z>>>7)*0x11d);z^=(y>>>i&1)*x;}return z;}
  function parity(data){const gen=Array(ECC).fill(0);gen[ECC-1]=1;let root=1;for(let i=0;i<ECC;i++){for(let j=0;j<ECC;j++){gen[j]=multiply(gen[j],root);if(j+1<ECC)gen[j]^=gen[j+1];}root=multiply(root,2);}const result=Array(ECC).fill(0);for(const b of data){const factor=b^result.shift();result.push(0);for(let j=0;j<ECC;j++)result[j]^=multiply(gen[j],factor);}return result;}
  function makeMatrix(value){
    const bytes=new TextEncoder().encode(value);if(bytes.length>106)throw new Error('Đường dẫn quá dài để tạo mã QR cục bộ.');
    const bits=[];const append=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push(v>>>i&1);};append(4,4);append(bytes.length,8);for(const b of bytes)append(b,8);
    append(0,Math.min(4,DATA*8-bits.length));while(bits.length%8)bits.push(0);const data=[];for(let i=0;i<bits.length;i+=8)data.push(bits.slice(i,i+8).reduce((a,b)=>(a<<1)|b,0));for(let i=0;data.length<DATA;i++)data.push(i%2===0?0xec:0x11);const all=data.concat(parity(data));
    const m=Array.from({length:SIZE},()=>Array(SIZE).fill(false));const reserved=Array.from({length:SIZE},()=>Array(SIZE).fill(false));
    function set(x,y,dark){if(x>=0&&x<SIZE&&y>=0&&y<SIZE){m[y][x]=!!dark;reserved[y][x]=true;}}
    for(let i=0;i<SIZE;i++){set(6,i,i%2===0);set(i,6,i%2===0);}
    for(const [cx,cy] of [[3,3],[SIZE-4,3],[3,SIZE-4]])for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const d=Math.max(Math.abs(x),Math.abs(y));set(cx+x,cy+y,d!==2&&d!==4);}
    for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++)set(30+x,30+y,Math.max(Math.abs(x),Math.abs(y))!==1);
    const formatData=8;let remainder=formatData;for(let i=0;i<10;i++)remainder=(remainder<<1)^((remainder>>>9)*0x537);const fmt=((formatData<<10)|remainder)^0x5412;const bit=i=>fmt>>>i&1;
    for(let i=0;i<=5;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));for(let i=9;i<15;i++)set(14-i,8,bit(i));for(let i=0;i<8;i++)set(SIZE-1-i,8,bit(i));for(let i=8;i<15;i++)set(8,SIZE-15+i,bit(i));set(8,SIZE-8,true);
    let index=0;for(let right=SIZE-1;right>=1;right-=2){if(right===6)right=5;for(let vert=0;vert<SIZE;vert++){const y=((right+1)&2)===0?SIZE-1-vert:vert;for(let j=0;j<2;j++){const x=right-j;if(!reserved[y][x]){const valueBit=index<all.length*8?(all[index>>>3]>>>(7-(index&7))&1):0;m[y][x]=Boolean(valueBit^((x+y)%2===0?1:0));index++;}}}}
    return m;
  }
  function draw(canvas,value){const matrix=makeMatrix(value);const quiet=4,scale=4;const size=(SIZE+2*quiet)*scale;canvas.width=size;canvas.height=size;const ctx=canvas.getContext('2d');if(!ctx)throw new Error('Canvas không khả dụng.');ctx.fillStyle='#fff';ctx.fillRect(0,0,size,size);ctx.fillStyle='#000';for(let y=0;y<SIZE;y++)for(let x=0;x<SIZE;x++)if(matrix[y][x])ctx.fillRect((x+quiet)*scale,(y+quiet)*scale,scale,scale);return matrix;}
  return {makeMatrix,draw};
});
