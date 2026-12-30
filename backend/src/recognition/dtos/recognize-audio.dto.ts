import { ApiProperty } from '@nestjs/swagger';

export class RecognizeAudioDto {
  @ApiProperty({ type: 'string', format: 'binary', description: 'Audio file (WAV, M4A)' })
  file: any;
}
