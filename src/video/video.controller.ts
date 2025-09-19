import { Controller, Post, Body } from '@nestjs/common';
import { VideoService } from './video.service';
import { CreateVideoDto } from './dto/create-video.dto';

@Controller('video')
export class VideoController {
  constructor(private readonly videoService: VideoService) {}

  @Post('generate')
  async generateVideo(@Body() dto: CreateVideoDto) {
    const output = await this.videoService.buildVideo(dto.scenes);
    return { message: 'Video generated successfully', output };
  }
}
