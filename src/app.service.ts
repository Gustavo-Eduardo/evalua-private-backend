import { Injectable } from '@nestjs/common'

@Injectable()
export class AppService {
  getHello(): string {
    return 'Welcome to Evalua Backend - Food Evaluation API. Use /api/auth/verify to authenticate.'
  }
}
