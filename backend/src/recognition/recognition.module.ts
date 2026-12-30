import { Module } from '@nestjs/common';
import { PrismaModule } from '../database/prisma.module';
import { UploadModule } from '../upload/upload.module';
import { RecognitionController } from './recognition.controller';
import { RecognitionService } from './recognition.service';

@Module({
  imports: [PrismaModule, UploadModule],
  providers: [RecognitionService],
  controllers: [RecognitionController],
})
export class RecognitionModule {}
