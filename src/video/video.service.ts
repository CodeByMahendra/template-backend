import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';
import { spawn } from 'child_process';
import { exec } from 'child_process';
import { promisify } from 'util';
import {
  createCanvas,
  loadImage,
  Image,
  CanvasRenderingContext2D,
} from 'canvas';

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

      const effects = [
        // 1️⃣ Viral Zoom Burst
        {
          name: 'Viral Zoom Burst',
          description:
            'Explosive zoom-in effect that stops the scroll - perfect for viral content',
          filter: `[0:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720[bg];
               [0:v]scale=w='if(gt(a,16/9),600,-1)':h='if(gt(a,16/9),-1,340)':force_original_aspect_ratio=decrease[main];
               [bg]boxblur=30:12,colorbalance=rs=0.15:gs=0.08:bs=-0.1,eq=contrast=1.2:saturation=0.7[bgviral];
               [main]unsharp=5:5:2.0:5:5:1.5[mainsharp];
               [bgviral][mainsharp]overlay=(W-w)/2:(H-h)/2,
               zoompan=z='1+0.015*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${Math.floor(duration * 25)}:s=1280x720:fps=25[v]`,
        },

        // 2️⃣ SMOOTH DRIFT FOCUS (Cinematic UGC)
        {
          name: 'Smooth Drift Focus',
          description:
            'Smooth lateral movement with focus pull - premium UGC style',
          filter: `[0:v]scale=1500:845:force_original_aspect_ratio=increase,crop=1500:845[bg];
               [0:v]scale=w='if(gt(a,16/9),700,-1)':h='if(gt(a,16/9),-1,395)':force_original_aspect_ratio=decrease[drift];
               [bg]boxblur=25:8,colorbalance=rs=0.12:gs=0.02:bs=-0.08[bgdrift];
               [drift]unsharp=5:5:1.8:5:5:1.2,eq=contrast=1.25:saturation=1.1[driftsharp];
               [bgdrift][driftsharp]overlay='W/2-w/2+15*sin(2*PI*t/6)':'H/2-h/2',
               scale=1280:720[v]`,
        },

        // 3 SIMPLE HORIZONTAL SIDE BLUR (Clean)
        {
          name: 'Horizontal Side Blur',
          description: 'Simple horizontal blur with centered sharp image',
          filter: `[0:v]scale=1280:720[bg]; 
             [0:v]scale=w='if(gt(a,16/9),1280,-1)':h='if(gt(a,16/9),-1,720)':force_original_aspect_ratio=decrease[fg]; 
             [bg]boxblur=20[bgblur]; 
             [bgblur][fg]overlay=(W-w)/2:(H-h)/2[v]`,
        },

        // 4️⃣ DYNAMIC PAN & SCAN (Professional Ad Style)
        {
          name: 'Dynamic Pan & Scan',
          description:
            'Smart panning with focus tracking - mimics camera operator',
          filter: `[0:v]scale=1600:900:force_original_aspect_ratio=increase,crop=1600:900[bg];
               [0:v]scale=w='if(gt(a,16/9),800,-1)':h='if(gt(a,16/9),-1,450)':force_original_aspect_ratio=decrease[pan];
               [bg]boxblur=15:4,colorbalance=rs=0.08:gs=0.05:bs=-0.05[bgpan];
               [pan]unsharp=5:5:1.4:5:5:1.0[pansharp];
               [bgpan][pansharp]overlay='W/2-w/2+100*sin(PI*t/4)':'H/2-h/2+30*cos(PI*t/3)',
               crop=1280:720[v]`,
        },

        // 5️⃣ SPLIT SCREEN REVEAL (Modern Social Media)
        {
          name: 'Split Screen Reveal',
          description:
            'Split reveal effect with blur transition - Instagram Stories style',
          filter: `[0:v]split[top][bottom];
               [top]scale=1280:360,boxblur=20:5[toptop];
               [bottom]scale=1280:360[bottombottom];
               [toptop][bottombottom]vstack,
               unsharp=5:5:1.2:5:5:0.8,eq=contrast=1.15:brightness=0.05[stacked];
               [0:v]scale=w='if(gt(a,16/9),500,-1)':h='if(gt(a,16/9),-1,280)':force_original_aspect_ratio=decrease[overlay];
               [stacked][overlay]overlay=(W-w)/2:(H-h)/2[v]`,
        },

        // 6️⃣ IMAGE MOVE-IN
        {
          name: 'Image Move-In',
          description: 'Image moves in from top-right corner',
          filter: `[0:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720[bg];
             [0:v]scale=400:300:force_original_aspect_ratio=increase,crop=400:300[small];
             [bg]boxblur=20:5[bgblur];
             [bgblur][small]overlay=x='W-w-50':y='50'[v]`,
        },

        // 7️⃣ SPOTLIGHT FOCUS (Product Showcase)
        {
          name: 'Spotlight Focus',
          description:
            'Dramatic spotlight effect - highlights subject like product ads',
          filter: `[0:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720[bg];
               [0:v]scale=w='if(gt(a,16/9),750,-1)':h='if(gt(a,16/9),-1,420)':force_original_aspect_ratio=decrease[spot];
               [bg]boxblur=35:15,eq=contrast=0.7:brightness=-0.2[bgdark];
               color=white@0.6:s=400x400[spotlight];
               [spotlight]boxblur=50:50[spotblur];
               [bgdark][spotblur]overlay='(W-w)/2':'(H-h)/2':eval=frame[bgspot];
               [spot]unsharp=5:5:2.0:5:5:1.5[spotsharp];
               [bgspot][spotsharp]overlay=(W-w)/2:(H-h)/2[v]`,
        },

        // 8 PRODUCT REVEAL ZOOM
        {
          name: 'Product Reveal Zoom',
          description: 'Zoom-in effect for product focus',
          filter: `[0:v]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720[bg];
             [0:v]scale=w='if(gt(a,16/9),750,-1)':h='if(gt(a,16/9),-1,420)':force_original_aspect_ratio=decrease[fg];
             [bg]boxblur=20:6[bgblur];
             [fg]unsharp=5:5:1.4:5:5:1.0[fgsharp];
             [bgblur][fgsharp]overlay=(W-w)/2:(H-h)/2,
             zoompan=z='1+0.002*on':x='640-640/zoom':y='360-360/zoom':d=250:s=1280x720:fps=25[v]`,
        },

        // 9 SIDE ZOOM IN
        {
          name: 'Side Zoom In',
          description: 'Zoom effect starting from one side',
          filter: `[0:v]scale=600:-1:force_original_aspect_ratio=decrease,
             pad=1280:720:(ow-iw)/2:(oh-ih)/2:white,
             zoompan=z='1+0.005*on':x='640-640/zoom':y='360-360/zoom':d=250:s=1280x720:fps=25[v]`,
        },

        // 🔟 VELOCITY RUSH (Speed Ramp)
        {
          name: 'Velocity Rush',
          description:
            'Speed ramping with motion blur - action-packed commercial style',
          filter: `[0:v]scale=1500:845:force_original_aspect_ratio=increase,crop=1500:845[bg];
               [0:v]scale=w='if(gt(a,16/9),800,-1)':h='if(gt(a,16/9),-1,450)':force_original_aspect_ratio=decrease[velocity];
               [bg]boxblur=40:15,eq=contrast=1.3:saturation=0.6[bgblur];
               [velocity]unsharp=5:5:2.2:5:5:1.8[velsharp];
               [bgblur][velsharp]overlay='W/2-w/2-50*t':'H/2-h/2',crop=1280:720,
               minterpolate=fps=50:mi_mode=mci:mc_mode=aobmc:vsbmc=1[smooth];
               [smooth]fps=25[v]`,
        },
      ];

      const chosenEffect = effects[Math.floor(Math.random() * effects.length)];
      console.log(
        `✅ Chosen Effect: ${chosenEffect.name} - ${chosenEffect.description}`,
      );

      try {
        await this.runFFmpeg([
          '-y',
          '-loop',
          '1',
          '-i',
          imagePath,
          '-t',
          duration.toString(),
          // '-filter_complex', chosenEffect,
          '-filter_complex',
          chosenEffect.filter, // <-- note the .filter here
          '-map',
          '[v]',
          '-pix_fmt',
          'yuv420p',
          '-r',
          '25',
          '-c:v',
          'libx264',
          '-preset',
          'ultrafast',
          '-crf',
          '23',
          clipPath,
        ]);

        console.log(`✅ Clip created successfully: ${clipPath}`);
        clips.push(clipPath);
      } catch (error) {
        console.error(` Error creating clip ${chunk_id}:`, error);
        // Fallback - simple clip without text
        await this.runFFmpeg([
          '-y',
          '-loop',
          '1',
          '-i',
          imagePath,
          '-t',
          duration.toString(),
          '-vf',
          `scale=1280:720`,
          '-pix_fmt',
          'yuv420p',
          '-r',
          '25',
          '-c:v',
          'libx264',
          '-preset',
          'ultrafast',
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



  private async mergeWithTransitions(
    clips: string[],
    scenes: SceneDto[],
    output: string,
  ) {
    const normalizedOutput = output.replace(/\\/g, '/');
    const normalizedClips = clips.map((clip) => clip.replace(/\\/g, '/'));

    if (clips.length === 1) {
      fs.renameSync(clips[0], output);
      return;
    }

    const outputDir = require('path').dirname(output);
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true });
    }

    console.log('🎨 Using Canvas-based transitions for superior quality...');

    try {
      await this.mergeWithCanvasTransitions(
        normalizedClips,
        scenes,
        normalizedOutput,
      );

      if (!fs.existsSync(output)) {
        throw new Error('Canvas method failed');
      }

      const stats = fs.statSync(output);
      console.log(
        `✅ Canvas Success! Size: ${Math.round(stats.size / 1024 / 1024)}MB`,
      );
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

  private async mergeWithCanvasTransitions(
    clips: string[],
    scenes: SceneDto[],
    output: string,
  ) {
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

      // 🔹 Extract all frames from each clip
      const framesList: string[][] = [];
      for (let i = 0; i < clips.length; i++) {
        const frames = await this.extractFrames(clips[i], tempDir, i, fps);
        framesList.push(frames);
      }

      for (let i = 0; i < clips.length; i++) {
        const scene = scenes[i];
        const frames = framesList[i];

        // 🔹 Main clip frames
        let mainDuration = scene.duration;
        if (i > 0) mainDuration -= transitionDuration / 2;
        if (i < clips.length - 1) mainDuration -= transitionDuration / 2;

        const mainFrames = Math.min(
          frames.length,
          Math.round(mainDuration * fps),
        );

        for (let f = 0; f < mainFrames; f++) {
          const img = (await loadImage(frames[f])) as Image;
          ctx.clearRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);

          if (scene.spoken_text) {
            ctx.font = '40px Arial';
            ctx.fillStyle = 'white';
            ctx.textAlign = 'center';
            ctx.fillText(scene.spoken_text, width / 2, height - 100);
          }

          const framePath = path.join(
            tempDir,
            `frame_${frameCount.toString().padStart(6, '0')}.jpg`,
          );
          fs.writeFileSync(
            framePath,
            canvas.toBuffer('image/jpeg', { quality: 0.85 }),
          );
          frameCount++;
        }

        // 🔹 Transition to next clip
        if (i < clips.length - 1) {
          const nextScene = scenes[i + 1];
          const nextFrames = framesList[i + 1];
          const transitionFrames = Math.round(transitionDuration * fps);
          const transitionName =
            nextScene.transition ||
            this.getRandomCanvasTransition(Object.keys(transitions));
          const transition =
            transitions[transitionName] || transitions.blurReveal;

          console.log('Transition Name:', transitionName);

          for (let t = 0; t < transitionFrames; t++) {
            const progress = t / (transitionFrames - 1);

            // current clip ka last frame
            const imgA = (await loadImage(frames[frames.length - 1])) as Image;
            // next clip ka first frame (ya progress-based)
            const imgB = (await loadImage(
              nextFrames[Math.min(nextFrames.length - 1, t)],
            )) as Image;

            ctx.clearRect(0, 0, width, height);
            transition(ctx, imgA, imgB, progress);

            if (nextScene.spoken_text) {
              ctx.font = '40px Arial';
              ctx.fillStyle = 'white';
              ctx.textAlign = 'center';
              ctx.fillText(nextScene.spoken_text, width / 2, height - 100);
            }

            const framePath = path.join(
              tempDir,
              `frame_${frameCount.toString().padStart(6, '0')}.jpg`,
            );
            fs.writeFileSync(
              framePath,
              canvas.toBuffer('image/jpeg', { quality: 0.85 }),
            );
            frameCount++;
          }
        }
      }

      // 🔹 Create final video from frames
      await this.createVideoFromFrames(tempDir, output, fps);

      // 🔹 Cleanup
      this.cleanup(tempDir);

      console.log('✅ Canvas video creation completed!');
    } catch (error) {
      console.error('❌ Canvas video creation failed:', error);
      this.cleanup(tempDir);
      throw error;
    }
  }

  private async extractFrames(
    videoPath: string,
    outputDir: string,
    index: number,
    fps: number,
  ): Promise<string[]> {
    const clipDir = path.join(outputDir, `clip_${index}`);
    if (!fs.existsSync(clipDir)) fs.mkdirSync(clipDir, { recursive: true });

    const cmd = `ffmpeg -i "${videoPath}" -r ${fps} -vf "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2:black" "${clipDir}/frame_%06d.jpg" -y`;
    await execAsync(cmd);

    return fs
      .readdirSync(clipDir)
      .filter((f) => f.endsWith('.jpg'))
      .map((f) => path.join(clipDir, f))
      .sort();
  }

  private async createVideoFromFrames(
    frameDir: string,
    output: string,
    fps: number,
  ) {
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
      const fileList = clips.map((clip) => `file '${clip}'`).join('\n');
      fs.writeFileSync(tempListFile, fileList, 'utf8');

      const cmd = [
        '-f',
        'concat',
        '-safe',
        '0',
        '-i',
        tempListFile,
        '-c',
        'copy',
        '-y',
        output,
      ];
      await this.runFFmpeg(cmd);
    } catch (demuxerError) {
      const inputs = clips
        .map((_, i) => `[${i}:v]scale=1280:720[s${i}]`)
        .join(';');
      const concats = clips.map((_, i) => `[s${i}]`).join('');
      const filterComplex = `${inputs};${concats}concat=n=${clips.length}:v=1[outv]`;

      const cmd = [
        ...clips.flatMap((c) => ['-i', c]),
        '-filter_complex',
        filterComplex,
        '-map',
        '[outv]',
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-crf',
        '28',
        '-pix_fmt',
        'yuv420p',
        '-r',
        '25',
        '-s',
        '1280x720',
        '-y',
        output,
      ];
      await this.runFFmpeg(cmd);
    } finally {
      if (fs.existsSync(tempListFile)) {
        fs.unlinkSync(tempListFile);
      }
    }
  }
}
