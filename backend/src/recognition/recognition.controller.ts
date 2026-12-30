import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UploadService } from '../upload/upload.service';
import { RecognizeMediaDto } from './dtos/recognize-media.dto';
import { RecognitionJobResponseDto } from './dtos/recognition-job-response.dto';
import { RecognitionService } from './recognition.service';

const AUDIO_TYPES = new Set([
  'audio/wav',
  'audio/mpeg',
  'audio/mp4',
  'audio/x-m4a',
]);
const IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

@ApiTags('Recognition')
@ApiBearerAuth('JWT')
@Controller('recognize')
@UseGuards(JwtAuthGuard)
export class RecognitionController {
  constructor(
    private readonly recognitionService: RecognitionService,
    private readonly uploadService: UploadService,
  ) {}

  @Post('audio')
  @HttpCode(201)
  @ApiBody({ type: RecognizeMediaDto })
  @ApiCreatedResponse({ type: RecognitionJobResponseDto })
  async recognizeAudio(
    @Body() body: RecognizeMediaDto,
    @Req() req: any,
  ): Promise<RecognitionJobResponseDto> {
    if (!AUDIO_TYPES.has(body.fileType.toLowerCase())) {
      throw new BadRequestException(
        'Invalid audio format. Supported: WAV, MP3, M4A',
      );
    }
    await this.assertUserUpload(body.fileKey, req.user.userId, body.fileSize);
    return this.recognitionService.recognizeAudio(
      req.user.userId,
      this.uploadService.getObjectUri(body.fileKey),
    );
  }

  @Post('image')
  @HttpCode(201)
  @ApiBody({ type: RecognizeMediaDto })
  @ApiCreatedResponse({ type: RecognitionJobResponseDto })
  async recognizeImage(
    @Body() body: RecognizeMediaDto,
    @Req() req: any,
  ): Promise<RecognitionJobResponseDto> {
    if (!IMAGE_TYPES.has(body.fileType.toLowerCase())) {
      throw new BadRequestException(
        'Invalid image format. Supported: JPEG, PNG, WebP, HEIC',
      );
    }
    await this.assertUserUpload(body.fileKey, req.user.userId, body.fileSize);
    return this.recognitionService.recognizeImage(
      req.user.userId,
      this.uploadService.getObjectUri(body.fileKey),
    );
  }

  @Get('jobs/:jobId')
  @ApiOkResponse({ type: RecognitionJobResponseDto })
  async getJobStatus(
    @Param('jobId') jobId: string,
    @Req() req: any,
  ): Promise<RecognitionJobResponseDto> {
    return this.recognitionService.getJobStatus(jobId, req.user.userId);
  }

  private async assertUserUpload(
    fileKey: string,
    userId: string,
    fileSize: number,
  ): Promise<void> {
    if (!(await this.uploadService.verifyUpload(fileKey, userId, fileSize))) {
      throw new NotFoundException('Uploaded media was not found');
    }
  }
}
