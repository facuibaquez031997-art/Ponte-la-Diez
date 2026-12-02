import { INestApplication, ValidationPipe } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import request from 'supertest'
import { AppModule } from './../src/app.module.js'

describe('Auth rate limit (e2e)', () => {
  let app: INestApplication

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({ imports: [AppModule] }).compile()
    app = moduleFixture.createNestApplication()
    app.setGlobalPrefix('api')
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true })
    )
    await app.init()
  })

  afterAll(async () => {
    await app.close()
  })

  it('answers 429 once login is called more than 10 times in a minute', async () => {
    const credentials = { email: 'nobody@test.local', password: 'password123' }
    for (let i = 0; i < 10; i++) {
      await request(app.getHttpServer()).post('/api/auth/login').send(credentials).expect(401)
    }
    await request(app.getHttpServer()).post('/api/auth/login').send(credentials).expect(429)
  })
})
