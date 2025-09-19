


import { Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';
import { spawn } from 'child_process';
import { SceneDto } from './dto/create-video.dto';

@Injectable()
export class VideoService {
  async buildVideo(scenes: SceneDto[]) {
    const clips: string[] = [];

    for (const scene of scenes) {
      const { image_filename, duration, spoken_text, chunk_id } = scene;

      const imagePath = path.join('assets/images', image_filename);
      const clipPath = path.join('assets/output', `clip_${chunk_id}.mp4`);

      // text overlay filter
    //   const drawText = `drawtext=text='${spoken_text}':fontcolor=white:fontsize=40:box=1:boxcolor=black@0.5:boxborderw=10:x=(w-text_w)/2:y=h-100`;
const fontPath = "C\\:/Windows/Fonts/arial.ttf"; // Windows
const safeText = spoken_text.replace(/:/g, '\\:').replace(/'/g, "\\'");

const drawText = `drawtext=fontfile='${fontPath}':text='${safeText}':fontcolor=white:fontsize=40:box=1:boxcolor=black@0.5:boxborderw=10:x=(w-text_w)/2:y=h-100`;

      await this.runFFmpeg([
        '-y',
  '-loop', '1',
  '-i', imagePath,
  '-t', duration.toString(),
  '-vf', `scale=1280:720,${drawText}`,
  '-pix_fmt', 'yuv420p',
  clipPath,
      ]);
        console.log("FFmpeg filter string:", `scale=1280:720,${drawText}`);

      clips.push(clipPath);
    }
  


    // Merge with transitions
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
  if (clips.length === 1) {
    fs.renameSync(clips[0], output);
    return;
  }

  let filter = '';
  let lastIndex = 0;
  let offset = 0;

  for (let i = 0; i < clips.length - 1; i++) {
    const transition = scenes[i + 1].transition || 'fade'; // default transition
    const duration = 1; // transition duration (sec)
    const clipDuration = scenes[i].duration; // current clip length

    // offset = previous offset + current clip duration - transition duration
    offset += clipDuration - duration;

    if (i === 0) {
      filter += `[0:v][1:v]xfade=transition=${transition}:duration=${duration}:offset=${offset}[v1];`;
    } else {
      filter += `[v${i}][${i + 1}:v]xfade=transition=${transition}:duration=${duration}:offset=${offset}[v${i + 1}];`;
    }

    lastIndex = i + 1;
  }

  const cmd = [
    ...clips.flatMap((c) => ['-i', c]),
    '-filter_complex', filter.slice(0, -1),
    '-map', `[v${lastIndex}]`,
    '-pix_fmt', 'yuv420p',
    output,
  ];

  await this.runFFmpeg(cmd);
}

}
