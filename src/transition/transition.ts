// src/video/transitions.ts

/**
 * Custom transitions library (30 effects)
 * Each transition returns an FFmpeg filter string.
 */


// export const transitions = {
//   // 🔹 Zoom & Pan
//   zoomIn: (i: number, d: number, o: number) => `
//     [${i}:v]scale=1280:720,zoompan=z='min(zoom+0.0015,1.5)':d=25*${d}[v${o}]`,
  
//   zoomOut: (i: number, d: number, o: number) => `
//     [${i}:v]scale=1280:720,zoompan=z='max(zoom-0.0015,1)':d=25*${d}[v${o}]`,
  
//   panLeft: (i: number, d: number, o: number) => `
//     [${i}:v]scale=1920:1080,crop=1280:720:n='x=iw*t/${d}':y=0[v${o}]`,
  
//   panRight: (i: number, d: number, o: number) => `
//     [${i}:v]scale=1920:1080,crop=1280:720:n='x=iw-(iw*t/${d})-1280':y=0[v${o}]`,
  
//   panUp: (i: number, d: number, o: number) => `
//     [${i}:v]scale=1280:1920,crop=1280:720:n='x=0':y='ih*t/${d}'[v${o}]`,
  
//   panDown: (i: number, d: number, o: number) => `
//     [${i}:v]scale=1280:1920,crop=1280:720:n='x=0':y='ih-(ih*t/${d})-720'[v${o}]`,

//   // 🔹 Blur & Background
//   blurOverlay: (i: number, d: number, o: number) => `
//     [${i}:v]scale=1280:720,boxblur=20:1[bg${o}];
//     [${i}:v]scale=640:-1[fg${o}];
//     [bg${o}][fg${o}]overlay=(W-w)/2:(H-h)/2:enable='between(t,0,${d})'[v${o}]`,
  
//   whiteBgZoom: (i: number, d: number, o: number) => `
//     color=white:s=1280x720:d=${d}[bg${o}];
//     [${i}:v]scale=640:-1,zoompan=z='min(zoom+0.002,1.3)':d=25*${d}[fg${o}];
//     [bg${o}][fg${o}]overlay=(W-w)/2:(H-h)/2[v${o}]`,
  
//   blackBgFade: (i: number, d: number, o: number) => `
//     color=black:s=1280x720:d=${d}[bg${o}];
//     [${i}:v]fade=t=in:st=0:d=1,fade=t=out:st=${d-1}:d=1[fg${o}];
//     [bg${o}][fg${o}]overlay=(W-w)/2:(H-h)/2[v${o}]`,
  
//   gradientBg: (i: number, d: number, o: number) => `
//     color=gradient:s=1280x720:c0=blue:c1=purple[bg${o}];
//     [${i}:v]scale=640:-1[fg${o}];
//     [bg${o}][fg${o}]overlay=(W-w)/2:(H-h)/2[v${o}]`,
  
//   colorPulse: (i: number, d: number, o: number) => `
//     color=red@0.5:s=1280x720:d=${d}[bg${o}];
//     [${i}:v]scale=640:-1[fg${o}];
//     [bg${o}][fg${o}]overlay=(W-w)/2:(H-h)/2:shortest=1,eq=contrast=1.2:brightness='sin(2*PI*t/${d})'[v${o}]`,
  
//   splitBlur: (i: number, d: number, o: number) => `
//     [${i}:v]scale=1280:720,boxblur=20:1[blur${o}];
//     [${i}:v]scale=1280:720[orig${o}];
//     [blur${o}][orig${o}]blend=all_expr='if(lte(X,W/2),A,B)'[v${o}]`,

//   // 🔹 Fade & Dissolve
//   crossFade: (i: number, d: number, o: number) => `
//     [${i}:v]format=pix_fmts=yuva420p,fade=t=in:st=0:d=1:alpha=1,
//     fade=t=out:st=${d-1}:d=1:alpha=1[v${o}]`,
  
//   fadeInZoom: (i: number, d: number, o: number) => `
//     [${i}:v]zoompan=z='min(zoom+0.002,1.2)':d=25*${d},fade=t=in:st=0:d=1[v${o}]`,
  
//   fadeOutSlide: (i: number, d: number, o: number) => `
//     [${i}:v]fade=t=out:st=${d-1}:d=1,translate=x='-t*100':y=0[v${o}]`,
  
//   flashWhite: (i: number, d: number, o: number) => `
//     [${i}:v]split[base${o}][tmp${o}];
//     [tmp${o}]colorchannelmixer=.3:.4:.3:0:.3:.4:.3:0:.3:.4:.3:0:0:0:0:1,fade=t=in:st=0:d=0.5:alpha=1[flash${o}];
//     [base${o}][flash${o}]overlay[v${o}]`,
  
//   glitchFade: (i: number, d: number, o: number) => `
//     [${i}:v]split=2[a${o}][b${o}];
//     [a${o}]hue=s=0,fade=t=out:st=${d-1}:d=1[c${o}];
//     [b${o}]transpose=1,fade=t=in:st=0:d=1[d${o}];
//     [c${o}][d${o}]blend=all_expr='if(mod(X,10)<5,A,B)'[v${o}]`,

//   // 🔹 Shape & Mask
//   circleReveal: (i: number, d: number, o: number) => `
//     [${i}:v]scale=1280:720,format=yuva420p,
//     geq=lum='if(lte(hypot(X-(W/2),Y-(H/2)),(t/${d})*max(W,H)/2),255,0)':a=255[v${o}]`,
  
//   rectangleWipe: (i: number, d: number, o: number) => `
//     [${i}:v]crop=w='(iw*t/${d})':h=ih:x=0:y=0[v${o}]`,
  
//   diagonalWipe: (i: number, d: number, o: number) => `
//     [${i}:v]crop=w=iw:h='(ih*t/${d})':x=0:y=0[v${o}]`,
  
//   radialBlur: (i: number, d: number, o: number) => `
//     [${i}:v]zoompan=z='min(1.5,max(1,((${d}-t)/${d})))':d=25*${d}[v${o}]`,
  
//   curtainOpen: (i: number, d: number, o: number) => `
//     [${i}:v]split[left${o}][right${o}];
//     [left${o}]crop=iw/2:ih:0:0,translate=x='-t*100'[L${o}];
//     [right${o}]crop=iw/2:ih:iw/2:0,translate=x='t*100'[R${o}];
//     [L${o}][R${o}]hstack[v${o}]`,

//   // 🔹 Motion & 3D
//   tiltLeft: (i: number, d: number, o: number) => `
//     [${i}:v]rotate='-0.02*t':c=black,zoompan=z='min(zoom+0.002,1.2)':d=25*${d}[v${o}]`,
  
//   tiltRight: (i: number, d: number, o: number) => `
//     [${i}:v]rotate='0.02*t':c=black,zoompan=z='min(zoom+0.002,1.2)':d=25*${d}[v${o}]`,
  
//   flipHorizontal: (i: number, d: number, o: number) => `
//     [${i}:v]hflip[v${o}]`,
  
//   flipVertical: (i: number, d: number, o: number) => `
//     [${i}:v]vflip[v${o}]`,
  
//   swingIn: (i: number, d: number, o: number) => `
//     [${i}:v]rotate='0.05*sin(2*PI*t/2)':c=black[v${o}]`,
  
//   bounceZoom: (i: number, d: number, o: number) => `
//     [${i}:v]scale=1280:720,zoompan=z='1+0.1*sin(2*PI*t/0.5)':d=25*${d}[v${o}]`,

//   // 🔹 Creative
//   filmBurn: (i: number, d: number, o: number) => `
//     [${i}:v]format=yuva420p[base${o}];
//     color=orange@0.5:s=1280x720:d=${d},fade=t=in:st=0:d=0.5:alpha=1[burn${o}];
//     [base${o}][burn${o}]overlay[v${o}]`,
  
//   lightSweep: (i: number, d: number, o: number) => `
//     [${i}:v]split[bg${o}][fg${o}];
//     [fg${o}]lutrgb=r='clip(val+100)':g='clip(val+100)':b='clip(val+100)',fade=t=in:st=0:d=0.5[light${o}];
//     [bg${o}][light${o}]blend=all_expr='if(between(X,mod(t*200,W),mod(t*200+200,W)),B,A)'[v${o}]`,
// };


// src/video/transitions/transitions.ts



// export const customTransitions: Record<string, string> = {
//   fade: "fade",
//   slideleft: "slideleft",
//   slideright: "slideright",
//   slideup: "slideup",
//   slidedown: "slidedown",

//   // 1. Blur background + foreground overlay (safe)
//   blurOverlay: "[0:v]scale=1280:720,boxblur=luma_radius=20:luma_power=1[bg];[1:v]scale=640:-1[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2",

//   // 2. Zoom In (static safe)
//   zoomIn: "zoompan=z='min(zoom+0.002,1.5)':d=125",

//   // 3. Zoom Out
//   zoomOut: "zoompan=z='if(eq(on,1),1.5,max(1,zoom-0.002))':d=125",

//   // 4. Ken Burns (slow pan left)
//   kenburnsLeft: "zoompan=z=1.2:x='iw*0.1':d=125",

//   // 5. Ken Burns (slow pan right)
//   kenburnsRight: "zoompan=z=1.2:x='iw*0.5':d=125",

//   // 6. White background with image center
//   whiteBg: "color=c=white:s=1280x720:d=3[bg];[1:v]scale=640:-1[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2",
// blackBg: "color=c=black:s=1280x720:d=3[bg];[1:v]scale=640:-1[fg];[bg][fg]overlay=(W-w)/2:(H-h)/2",


//   // 8. Rotate in (safe)
//   rotateIn: "rotate=PI/12:ow=rotw(iw):oh=roth(ih)",

//   // 9. Rotate out
//   rotateOut: "rotate=-PI/12:ow=rotw(iw):oh=roth(ih)",

//   // 10. Bounce scale (static safe)
//   bounce: "scale=iw*1.05:ih*1.05",

//   // 11. Shake effect (static safe)
//   shake: "translate=x='5':y='5'",

//   // 12. Flip horizontal
//   flipH: "hflip",

//   // 13. Flip vertical
//   flipV: "vflip",

//   // 14. Circle reveal
//   circleReveal: "geq='if(lte(sqrt((X-W/2)^2+(Y-H/2)^2),T*200),255,0)'",

//   // 15. Blur In (static boxblur safe)
//   blurIn: "boxblur=luma_radius=10:luma_power=1",

//   // 16. Blur Out (static boxblur safe)
//   blurOut: "boxblur=luma_radius=10:luma_power=1",

//   // 17. Sepia tone
//   sepia: "colorchannelmixer=.393:.769:.189:0:.349:.686:.168:0:.272:.534:.131",

//   // 18. Grayscale
//   grayscale: "hue=s=0",

//   // 19. Glow effect
//   glow: "eq=brightness=0.06:saturation=1.5",

//   // 20. Vintage look
//   vintage: "curves=vintage",

//   // 21. Invert colors
//   invert: "negate",

//   // 22. Posterize
//   posterize: "lutyuv=y='floor(val/32)*32':u='floor(val/32)*32':v='floor(val/32)*32'",

//   // 23. Edge detect
//   edges: "edgedetect=low=0.1:high=0.4",

//   // 24. Cartoonize
//   cartoon: "edgedetect,negate,hue=s=0",

//   // 25. Mosaic
//   mosaic: "scale=160:90,scale=1280:720:flags=neighbor",

//   // 26. Pixelate
//   pixelate: "scale=64:36,scale=1280:720:flags=neighbor",

//   // 27. Color boost
//   boost: "eq=saturation=2:contrast=1.2",

//   // 28. Light flash
//   flash: "eq=brightness=0.5",

//   // 29. Slide diagonal
//   slideDiag: "translate=x=50:y=50",

//   // 30. Overlay text fade-in (static safe)
//   textFade: "drawtext=text='Next Scene':fontcolor=white:fontsize=48:x=(w-text_w)/2:y=(h-text_h)/2:alpha=1"
// };

export const customTransitions: Record<string, string> = {
  "fade": "fade",
  "wipeleft": "wipeleft",
  "wiperight": "wiperight",
  "wipeup": "wipeup",
  "wipedown": "wipedown",
  "slideleft": "slideleft",
  "slideright": "slideright",
  "slideup": "slideup",
  "slidedown": "slidedown",
  "circleopen": "circleopen",
  "circleclose": "circleclose",
  "rectcrop": "rectcrop",
  "distance": "distance",
  "fadeblack": "fadeblack",
  "fadewhite": "fadewhite",
  "smoothleft": "smoothleft",
  "smoothright": "smoothright",
  "smoothup": "smoothup",
  "smoothdown": "smoothdown"
};
