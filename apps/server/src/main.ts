import { ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { AppModule } from './app.module.js'

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule)
  const config = app.get(ConfigService)

  // Behind the hosting proxy every request would share one IP and the auth rate limit would hit everyone.
  if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1)

  app.setGlobalPrefix('api')
  app.enableCors({ origin: config.getOrThrow<string>('CORS_ORIGIN').split(',') })
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })
  )

  await app.listen(config.getOrThrow<number>('PORT'))
}

await bootstrap()
