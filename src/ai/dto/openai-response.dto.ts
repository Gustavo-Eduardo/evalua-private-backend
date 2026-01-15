import { NaliAction } from './nali-context.dto';

export class OpenAIResponseDto {
  raw: any;
  message?: string;
  function_call?: any;
  actions?: NaliAction[];
}

export class MessageDto {
  role: 'bot' | 'user';
  content: string;
}

export class MessageResponseDto {
  response: string;
  actions?: NaliAction[];
}