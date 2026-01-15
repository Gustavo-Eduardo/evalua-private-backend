import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { AiService } from './ai.service';
import { ConversationIdDto, MessageRequestDto } from './dto/openai-request.dto';
import { MessageDto, MessageResponseDto } from './dto/openai-response.dto';

@Controller('ai')
@UseGuards()
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('conversations')
  async createConversation(): Promise<ConversationIdDto> {
    const conversationId = this.aiService.createConversation();
    return { id: conversationId };
  }

  @Post('conversations/:conversationId/messages')
  async sendMessage(
    @Param('conversationId') conversationId: string,
    @Body() body: MessageRequestDto,
  ): Promise<MessageResponseDto> {
    const result = await this.aiService.sendMessage(
      conversationId,
      body.content,
      body.context,
    );
    return {
      response: result.response,
      actions: result.actions,
    };
  }

  @Get('conversations/:conversationId/messages')
  async getMessages(
    @Param('conversationId') conversationId: string,
  ): Promise<MessageDto[]> {
    return this.aiService.getMessages(conversationId);
  }
}
