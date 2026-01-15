import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { NaliContext } from './nali-context.dto';

export interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant' | 'tool';
  content: string;
}

export interface OpenAIRequestData {
  input: string;
  messages: OpenAIMessage[];
  context?: NaliContext;
}

export class MessageRequestDto {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsOptional()
  @IsObject()
  context?: NaliContext;
}

export class ConversationIdDto {
  id: string;
}
