import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';
import { spawn } from 'child_process';
import { exec } from 'child_process';
import { promisify } from 'util';
import { createCanvas, loadImage,Image, CanvasRenderingContext2D } from 'canvas';


import { SceneDto } from './dto/create-video.dto';
import { transitions } from 'src/transition/transition';


const execAsync = promisify(exec);

@Injectable()
export class VideoService {


async buildVideo(scenes: SceneDto[]) {
  const clips: string[] = [];

  for (const scene of scenes) {
    const { image_filename, duration, chunk_id } = scene;

    const imagePath = path.join('assets/images', image_filename);
    const clipPath = path.join('assets/output', `clip_${chunk_id}.mp4`);

    //  4 WORKING Professional Effects WITHOUT TEXT
    const effects = [
      // 1️ Simple Blurred Background + Centered Image
      `[0:v]scale=1280:720[bg];[0:v]scale=w='if(gt(a,16/9),1280,-1)':h='if(gt(a,16/9),-1,720)':force_original_aspect_ratio=decrease[fg];[bg]boxblur=15[bgblur];[bgblur][fg]overlay=(W-w)/2:(H-h)/2[v]`,

      // // 2️ Zoom In Effect
      `[0:v]scale=1280:720[bg];[0:v]scale=w='if(gt(a,16/9),1280,-1)':h='if(gt(a,16/9),-1,720)':force_original_aspect_ratio=decrease,zoompan=z='min(1+0.5*t/${duration},1.3)':d=1:s=1280x720[fg];[bg]boxblur=15[bgblur];[bgblur][fg]overlay=(W-w)/2:(H-h)/2[v]`,

      // // 3️ Pan Right Effect
      `[0:v]scale=1920:1080[bg];[0:v]scale=w='if(gt(a,16/9),1920,-1)':h='if(gt(a,16/9),-1,1080)':force_original_aspect_ratio=decrease,crop=1280:720:'min(iw-1280,t*50)':0[fg];[bg]boxblur=15,crop=1280:720:320:180[bgblur];[bgblur][fg]overlay=0:0[combined];[combined]overlay=0:0[v]`,

      // // 4️ Simple Static (Most Reliable)
      `[0:v]scale=1280:720[bg];[0:v]scale=w='if(gt(a,16/9),1280,-1)':h='if(gt(a,16/9),-1,720)':force_original_aspect_ratio=decrease[fg];[bg]boxblur=15[bgblur];[bgblur][fg]overlay=(W-w)/2:(H-h)/2[v]`,

      // Horizontal Side Blur Effect
`[0:v]scale=1280:720[bg];
 [0:v]scale=w='if(gt(a,16/9),1280,-1)':h='if(gt(a,16/9),-1,720)':force_original_aspect_ratio=decrease[fg];
 [bg]crop=1280:720:(iw-1280)/2:0,boxblur=15[bgblur];
 [bgblur][fg]overlay=(W-w)/2:(H-h)/2[v]`,

 // Vertical Side Blur Effect
`[0:v]scale=1280:720[bg];
 [0:v]scale=w='if(gt(a,16/9),1280,-1)':h='if(gt(a,16/9),-1,720)':force_original_aspect_ratio=decrease[fg];
 [bg]crop=1280:720:0:(ih-720)/2,boxblur=15[bgblur];
 [bgblur][fg]overlay=(W-w)/2:(H-h)/2[v]`,

 `[0:v]format=gray,scale=1280:720[bg];
[0:v]scale=1280:-1[fg];
[bg][fg]overlay=(W-w)/2:(H-h)/2[v]
`


    ];

    // Randomly pick one effect
    const chosenEffect = effects[Math.floor(Math.random() * effects.length)];
    console.log("Chosen Effect ✅", chosenEffect);

    try {
      await this.runFFmpeg([
        '-y',
        '-loop', '1',
        '-i', imagePath,
        '-t', duration.toString(),
        '-filter_complex', chosenEffect,
        '-map', '[v]',
        '-pix_fmt', 'yuv420p',
        '-r', '25',
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-crf', '23',
        clipPath,
      ]);

      console.log(`✅ Clip created successfully: ${clipPath}`);
      clips.push(clipPath);

    } catch (error) {
      console.error(`❌ Error creating clip ${chunk_id}:`, error);
      // Fallback - simple clip without text
      await this.runFFmpeg([
        '-y',
        '-loop', '1',
        '-i', imagePath,
        '-t', duration.toString(),
        '-vf', `scale=1280:720`,
        '-pix_fmt', 'yuv420p',
        '-r', '25',
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        clipPath,
      ]);
      clips.push(clipPath);
    }
  }

  const finalOutput = path.join('assets/output', `final_${Date.now()}.mp4`);
  await this.mergeWithTransitions(clips, scenes, finalOutput);

  return finalOutput;
}

  private runFFmpeg(args: string[]): Promise<void> {
    return new Promise((resolve, reject) => {
      const ff = spawn('ffmpeg', ['-y', ...args]);
      ff.stderr.on('data', (d) => console.log(d.toString()));
      ff.on('close', (code) => {
        if (code === 0) resolve();
        else reject(`FFmpeg error: ${code}`);
      });
    });
  }

  private async mergeWithTransitions(clips: string[], scenes: SceneDto[], output: string) {
    // Fix Windows paths
    const normalizedOutput = output.replace(/\\/g, '/');
    const normalizedClips = clips.map(clip => clip.replace(/\\/g, '/'));
    
    if (clips.length === 1) {
      fs.renameSync(clips[0], output);
      return;
    }
    
    // Ensure output directory exists
    const outputDir = require('path').dirname(output);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    console.log('🎨 Using Canvas-based transitions for superior quality...');
    
    try {
  
      await this.mergeWithCanvasTransitions(normalizedClips, scenes, normalizedOutput);
      
      if (!fs.existsSync(output)) {
        throw new Error('Canvas method failed');
      }
      
      const stats = fs.statSync(output);
      console.log(`✅ Canvas Success! Size: ${Math.round(stats.size / 1024 / 1024)}MB`);
      
    } catch (canvasError) {
      console.log('❌ Canvas failed, falling back to simple FFmpeg...');
      
      try {
        await this.ultraSimpleConcat(normalizedClips, normalizedOutput);
        console.log('✅ Simple concat successful!');
      } catch (concatError) {
        console.error('❌ All methods failed:', concatError);
        throw concatError;
      }
    }
  }


private async mergeWithCanvasTransitions(clips: string[], scenes: SceneDto[], output: string) {
  const width = 1280;
  const height = 720;
  const fps = 25;
  const transitionDuration = 1; 

  const tempDir = path.join(path.dirname(output), 'temp_frames');
  if (!fs.existsSync(tempDir)) fs.mkdirSync(tempDir, { recursive: true });

  let frameCount = 0;

  try {
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Preload images
    const images: Image[] = [];
    for (let i = 0; i < clips.length; i++) {
      const img = await loadImage(await this.extractFrame(clips[i], tempDir, i)) as Image;
      images.push(img);
    }

    for (let i = 0; i < clips.length; i++) {
      const scene = scenes[i];

      // Calculate main clip frames
      let mainDuration = scene.duration;
      if (i > 0) mainDuration -= transitionDuration / 2; // subtract half previous transition
      if (i < clips.length - 1) mainDuration -= transitionDuration / 2; // subtract half next transition
      const mainFrames = Math.round(mainDuration * fps);

      // Draw main clip frames
      for (let f = 0; f < mainFrames; f++) {
        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(images[i], 0, 0, width, height);

        // Overlay text if needed
        if (scene.spoken_text) {
          ctx.font = '40px Arial';
          ctx.fillStyle = 'white';
          ctx.textAlign = 'center';
          ctx.fillText(scene.spoken_text, width / 2, height - 100);
        }

        const framePath = path.join(tempDir, `frame_${frameCount.toString().padStart(6, '0')}.jpg`);
        fs.writeFileSync(framePath, canvas.toBuffer('image/jpeg', { quality: 0.85 }));
        frameCount++;
      }

      // Draw transition frames if not last clip
      if (i < clips.length - 1) {
        const nextScene = scenes[i + 1];
        const nextImage = images[i + 1];
        const transitionFrames = Math.round(transitionDuration * fps);
        const transitionName = nextScene.transition || this.getRandomCanvasTransition(Object.keys(transitions));
        const transition = transitions[transitionName] || transitions.blurReveal;

        console.log("transition=",transition)
        console.log("Transition Name:",transitionName)

        for (let t = 0; t < transitionFrames; t++) {
          const progress = t / (transitionFrames - 1);
          ctx.clearRect(0, 0, width, height);
          transition(ctx, images[i], nextImage, progress);

          // Overlay text of next clip if needed
          if (nextScene.spoken_text) {
            ctx.font = '40px Arial';
            ctx.fillStyle = 'white';
            ctx.textAlign = 'center';
            ctx.fillText(nextScene.spoken_text, width / 2, height - 100);
          }

          const framePath = path.join(tempDir, `frame_${frameCount.toString().padStart(6, '0')}.jpg`);
          fs.writeFileSync(framePath, canvas.toBuffer('image/jpeg', { quality: 0.85 }));
          frameCount++;
        }
      }
    }

    // Create video from frames
    await this.createVideoFromFrames(tempDir, output, fps);

    // Cleanup temporary frames
    this.cleanup(tempDir);

    console.log(' Canvas video creation completed! Total length = sum of clip durations.');
  } catch (error) {
    console.error(' Canvas video creation failed:', error);
    this.cleanup(tempDir);
    throw error;
  }
}



  private async extractFrame(videoPath: string, outputDir: string, index: number): Promise<string> {
    const outputPath = path.join(outputDir, `input_${index}.png`);
    await execAsync(`ffmpeg -i "${videoPath}" -vf "select=eq(n\\,0)" -vframes 1 "${outputPath}" -y`);
    return outputPath;
  }
private async createVideoFromFrames(frameDir: string, output: string, fps: number) {
  const frameDirNormalized = frameDir.replace(/\\/g, '/');
  const outputNormalized = output.replace(/\\/g, '/');
  
  const command = `ffmpeg -r ${fps} -i "${frameDirNormalized}/frame_%06d.jpg" -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -r ${fps} "${outputNormalized}" -y`;
  await execAsync(command);
}


  private getRandomCanvasTransition(transitionNames: string[]): string {
    return transitionNames[Math.floor(Math.random() * transitionNames.length)];
  }

  private cleanup(dir: string) {
    if (fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }

  private async ultraSimpleConcat(clips: string[], output: string) {
    const tempListFile = output.replace('.mp4', '_list.txt');
    
    try {
      const fileList = clips.map(clip => `file '${clip}'`).join('\n');
      fs.writeFileSync(tempListFile, fileList, 'utf8');
      
      const cmd = [
        '-f', 'concat',
        '-safe', '0',
        '-i', tempListFile,
        '-c', 'copy',
        '-y',
        output
      ];
      

      await this.runFFmpeg(cmd);
      
    } catch (demuxerError) {
    
      
      const inputs = clips.map((_, i) => `[${i}:v]scale=1280:720[s${i}]`).join(';');
      const concats = clips.map((_, i) => `[s${i}]`).join('');
      const filterComplex = `${inputs};${concats}concat=n=${clips.length}:v=1[outv]`;
      
      const cmd = [
        ...clips.flatMap(c => ['-i', c]),
        '-filter_complex', filterComplex,
        '-map', '[outv]',
        '-c:v', 'libx264',
        '-preset', 'ultrafast',
        '-crf', '28',
        '-pix_fmt', 'yuv420p',
        '-r', '25',
        '-s', '1280x720',
        '-y',
        output
      ];
      
      await this.runFFmpeg(cmd);
    } finally {
      if (fs.existsSync(tempListFile)) {
        fs.unlinkSync(tempListFile);
      }
    }
  }
}