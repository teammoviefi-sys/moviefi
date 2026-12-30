import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, Max, Min } from 'class-validator';

export class SignUploadDto {
  @ApiProperty({ example: 'scene.m4a' })
  @IsString()
  @IsNotEmpty()
  fileName: string;

  @ApiProperty({ example: 'audio/mp4' })
  @IsString()
  @IsNotEmpty()
  fileType: string;

  @ApiProperty({ example: 482190, maximum: 104857600 })
  @IsInt()
  @Min(1)
  @Max(100 * 1024 * 1024)
  fileSize: number;
}

export class VerifyUploadDto {
  @ApiProperty({ example: 'uploads/user-id/uuid-scene.m4a' })
  @IsString()
  @IsNotEmpty()
  fileKey: string;

  @ApiProperty({ example: 482190, maximum: 104857600 })
  @IsInt()
  @Min(1)
  @Max(100 * 1024 * 1024)
  fileSize: number;
}
