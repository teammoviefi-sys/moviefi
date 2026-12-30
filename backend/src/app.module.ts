import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './database/prisma.module';
import { AuthModule } from './auth/auth.module';
import { RecognitionModule } from './recognition/recognition.module';
import { MoviesModule } from './movies/movies.module';
import { UsersModule } from './users/users.module';
import { SearchModule } from './search/search.module';
import { UploadModule } from './upload/upload.module';

function positiveInteger(value: string | undefined, fallback: number): number {
  const parsed = Number(value);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
}

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, envFilePath: '.env' }),
    ThrottlerModule.forRoot([
      {
        ttl: positiveInteger(process.env.RATE_LIMIT_TTL_MS, 60_000),
        limit: positiveInteger(process.env.RATE_LIMIT_MAX_REQUESTS, 100),
      },
    ]),
    PrismaModule,
    AuthModule,
    RecognitionModule,
    MoviesModule,
    UsersModule,
    SearchModule,
    UploadModule,
  ],
  controllers: [AppController],
  providers: [AppService, { provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}