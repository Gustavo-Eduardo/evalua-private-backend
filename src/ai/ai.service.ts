import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import { OpenAIMessage, OpenAIRequestData } from './dto/openai-request.dto';
import { randomUUID } from 'crypto';
import { MessageDto } from './dto/openai-response.dto';
import { NaliAction, NaliContext } from './dto/nali-context.dto';
import { ToolHandlersService } from './tool-handlers.service';
import { getNaliSystemPrompt } from './prompts/nali-system';

interface ConversationData {
  messages: OpenAIMessage[];
  context?: NaliContext;
}

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private readonly openaiUrl = 'https://api.openai.com/v1/chat/completions';
  private conversations: Map<string, ConversationData> = new Map();

  constructor(
    private config: ConfigService,
    private toolHandlers: ToolHandlersService,
  ) {}

  private getTools() {
    return [
      {
        type: 'function',
        function: {
          name: 'get_food_types',
          description:
            'Obtiene todos los tipos de alimentos disponibles agrupados por categoría. Usar para mostrar opciones al usuario.',
          parameters: {
            type: 'object',
            properties: {},
            required: [],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'get_categories_for_food',
          description:
            'Obtiene las categorías de evaluación recomendadas y disponibles para un tipo de alimento específico.',
          parameters: {
            type: 'object',
            properties: {
              foodTypeName: {
                type: 'string',
                description:
                  'Nombre del tipo de alimento (ej: "Cerveza", "Vino", "Café")',
              },
            },
            required: ['foodTypeName'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'select_food_type',
          description:
            'Acción para seleccionar un tipo de alimento para la evaluación. Requiere confirmación del usuario.',
          parameters: {
            type: 'object',
            properties: {
              foodTypeId: {
                type: 'string',
                description: 'ID del tipo de alimento',
              },
              foodTypeName: {
                type: 'string',
                description: 'Nombre del tipo de alimento',
              },
            },
            required: ['foodTypeId', 'foodTypeName'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'select_categories',
          description:
            'Acción para seleccionar categorías y cualidades para la evaluación. Requiere confirmación del usuario.',
          parameters: {
            type: 'object',
            properties: {
              categories: {
                type: 'array',
                description: 'Lista de categorías a seleccionar',
                items: {
                  type: 'object',
                  properties: {
                    categoriaId: { type: 'string' },
                    title: { type: 'string' },
                    cualidadIds: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                    items: {
                      type: 'array',
                      items: { type: 'string' },
                    },
                  },
                  required: ['categoriaId', 'title', 'cualidadIds', 'items'],
                },
              },
            },
            required: ['categories'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'navigate_to_step',
          description:
            'Navega a un paso específico del proceso de creación de evaluación.',
          parameters: {
            type: 'object',
            properties: {
              step: {
                type: 'string',
                enum: ['tipo-alimento', 'categorias', 'confirmacion'],
                description: 'El paso al que navegar',
              },
            },
            required: ['step'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'set_evaluation_name',
          description: 'Establece el nombre para la evaluación que se está creando.',
          parameters: {
            type: 'object',
            properties: {
              name: {
                type: 'string',
                description: 'Nombre de la evaluación',
              },
            },
            required: ['name'],
          },
        },
      },
      {
        type: 'function',
        function: {
          name: 'create_evaluation',
          description:
            'Crea la evaluación con las selecciones actuales. Requiere confirmación del usuario.',
          parameters: {
            type: 'object',
            properties: {
              confirm: {
                type: 'boolean',
                description: 'true para confirmar la creación',
              },
            },
            required: ['confirm'],
          },
        },
      },
    ];
  }

  async callOpenAI(payload: OpenAIRequestData): Promise<{
    raw: any;
    message: string;
    actions: NaliAction[];
  }> {
    const key = this.config.get<string>('OPENAI_API_KEY');
    if (!key) throw new Error('OPENAI_API_KEY no configurada');

    const history = payload.messages ?? [];
    const systemPrompt = getNaliSystemPrompt(payload.context);

    const messages: any[] = [
      { role: 'system', content: systemPrompt },
      ...history,
    ];

    if (payload.input) {
      messages.push({ role: 'user', content: payload.input });
    }

    const tools = this.getTools();
    const collectedActions: NaliAction[] = [];

    const body = {
      model: 'gpt-4o-mini',
      messages,
      tools,
      tool_choice: 'auto',
    };

    try {
      let resp = await axios.post(this.openaiUrl, body, {
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
        },
      });

      let data = resp.data;
      let choice = data.choices && data.choices[0];

      if (!choice) return { raw: data, message: '', actions: [] };

      let assistantMessage = choice.message;

      // Handle tool calls loop
      while (assistantMessage.tool_calls && assistantMessage.tool_calls.length > 0) {
        // Add assistant message with tool calls to messages
        messages.push(assistantMessage);

        for (const toolCall of assistantMessage.tool_calls) {
          const toolId = toolCall.id;
          const functionName = toolCall.function.name;
          let functionArgs = {};

          try {
            functionArgs = JSON.parse(toolCall.function.arguments);
          } catch (e) {
            this.logger.warn(`Failed to parse tool arguments: ${toolCall.function.arguments}`);
          }

          // Execute tool and get response
          const toolResponse = await this.toolHandlers.handleToolCall(
            functionName,
            functionArgs,
            payload.context,
          );

          // If it's an action, collect it for frontend
          if (toolResponse.type === 'action') {
            collectedActions.push({
              type: toolResponse.action!,
              params: toolResponse.params!,
              requiresConfirmation: toolResponse.requiresConfirmation!,
              description: toolResponse.description!,
            });
          }

          // Add tool response to messages
          messages.push({
            role: 'tool',
            content: JSON.stringify(toolResponse),
            tool_call_id: toolId,
          });
        }

        // Continue conversation with tool results
        const continueBody = {
          model: 'gpt-4o-mini',
          messages,
          tools,
          tool_choice: 'auto',
        };

        resp = await axios.post(this.openaiUrl, continueBody, {
          headers: {
            Authorization: `Bearer ${key}`,
            'Content-Type': 'application/json',
          },
        });

        data = resp.data;
        choice = data.choices && data.choices[0];
        assistantMessage = choice?.message || { content: '' };
      }

      return {
        raw: data,
        message: assistantMessage.content || '',
        actions: collectedActions,
      };
    } catch (err: any) {
      this.logger.error('OpenAI request failed', err?.response?.data ?? err?.message);
      throw err;
    }
  }

  async sendMessage(
    conversationId: string,
    content: string,
    context?: NaliContext,
  ): Promise<{ response: string; actions: NaliAction[] }> {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) {
      throw new NotFoundException(`Conversation with id ${conversationId} not found`);
    }

    // Update context if provided
    if (context) {
      conversation.context = context;
    }

    conversation.messages.push({ role: 'user', content });

    const openAIResponse = await this.callOpenAI({
      input: content,
      messages: conversation.messages,
      context: conversation.context,
    });

    conversation.messages.push({ role: 'assistant', content: openAIResponse.message });

    return {
      response: openAIResponse.message,
      actions: openAIResponse.actions,
    };
  }

  createConversation(): string {
    const conversationId = randomUUID();
    this.conversations.set(conversationId, {
      messages: [],
      context: undefined,
    });
    return conversationId;
  }

  getMessages(id: string): MessageDto[] {
    const conversation = this.conversations.get(id);
    if (!conversation) {
      throw new NotFoundException(`Conversation with id ${id} not found`);
    }
    return conversation.messages
      .filter((m) => m.role === 'user' || m.role === 'assistant')
      .map((message) => ({
        role: message.role === 'assistant' ? 'bot' : 'user',
        content: message.content,
      }));
  }
}
