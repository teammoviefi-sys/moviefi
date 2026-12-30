import {
  Body,
  Controller,
  HttpCode,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { SignUploadDto, VerifyUploadDto } from './dtos/upload.dto';
import { UploadService } from './upload.service';

@ApiTags('Upload')
@ApiBearerAuth('JWT')
@Controller('upload')
@UseGuards(JwtAuthGuard)
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post('sign')
  @HttpCode(200)
  @ApiOkResponse({
    description: 'Returns an S3 presigned PUT URL and user-scoped file key.',
  })
  async generateSignedUrl(@Body() body: SignUploadDto, @Req() req: any) {
    return this.uploadService.generateSignedUploadUrl(
      body.fileName,
      body.fileType,
      body.fileSize,
      req.user.userId,
    );
  }

  @Post('verify')
  @HttpCode(200)
  @ApiOkResponse({ description: 'Confirms that the uploaded object exists.' })
  async verifyUpload(@Body() body: VerifyUploadDto, @Req() req: any) {
    return {
      valid: await this.uploadService.verifyUpload(
        body.fileKey,
        req.user.userId,
        body.fileSize,
      ),
    };
  }
}
