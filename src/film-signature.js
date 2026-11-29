import * as THREE from 'three';

export const FILM_SIGNATURE='shhhh its a secret...';
export const BEAM_SIGNATURE='luv leek, bbabymoses and glxck were here';

export async function createFilmSignature(){
  const font=new FontFace('DCUT Signature',"url('/fonts/nothing-you-could-do.ttf')");
  try{document.fonts.add(await font.load());}catch{ /* Keep the signature readable if a font request fails. */ }
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=2304;
  const ctx=canvas.getContext('2d');
  ctx.translate(512,1152);ctx.rotate(-.13);
  ctx.fillStyle='#d3d8dc';ctx.strokeStyle='#d3d8dc';
  ctx.textAlign='center';ctx.textBaseline='middle';
  const lines=[['shhhh',188,-235,-18],['its a',170,0,12],['secret...',170,235,-8]];
  for(const [text,size,y,x] of lines){
    ctx.font=`${size}px "DCUT Signature", cursive`;
    ctx.fillText(text,x,y,820);
  }
  // A loose pen flourish: a quick signature rather than a boxed label.
  ctx.globalAlpha=.8;ctx.lineWidth=5;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-345,453);ctx.bezierCurveTo(-150,480,170,403,350,416);ctx.bezierCurveTo(400,419,334,452,300,465);ctx.stroke();
  ctx.globalAlpha=.45;ctx.lineWidth=2;
  ctx.beginPath();ctx.moveTo(-295,478);ctx.bezierCurveTo(-90,451,160,456,267,438);ctx.stroke();
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
  texture.anisotropy=4;texture.name='DCUT_Backside_Signature';
  return texture;
}

// Wide lettering for the projector beam, using the same loaded ink font.
export function createBeamSignatureTexture(){
  const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=640;
  const ctx=canvas.getContext('2d');ctx.translate(768,320);ctx.rotate(-.045);
  ctx.fillStyle='#d3d8dc';ctx.strokeStyle='#d3d8dc';ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='104px "DCUT Signature", cursive';ctx.fillText('luv leek, bbabymoses',0,-105,1340);
  ctx.font='110px "DCUT Signature", cursive';ctx.fillText('and glxck were here',12,70,1340);
  ctx.globalAlpha=.7;ctx.lineWidth=4;ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(-560,190);ctx.bezierCurveTo(-260,226,220,151,550,173);ctx.stroke();
  const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;
  texture.name='Hidden_Projector_Beam_Signatures';return texture;
}
