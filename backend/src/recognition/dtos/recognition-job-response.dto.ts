import { ApiProperty } from '@nestjs/swagger';

export class RecognitionJobResponseDto {
  @ApiProperty({ example: 'job-id-123' })
  id: string;

  @ApiProperty({ example: 'pending' })
  status: string;

  @ApiProperty({ example: 'audio' })
  mediaType: string;

  @ApiProperty({ example: 'movie-id-456', nullable: true })
  recognizedMovieId?: string | null;

  @ApiProperty({ example: 0.95, nullable: true })
  confidence?: number | null;

  @ApiProperty({ example: null, nullable: true })
  errorMessage?: string | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}
