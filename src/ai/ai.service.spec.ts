import axios from 'axios';
import { AiService } from './ai.service';
import { ConfigService } from '@nestjs/config';
import { ToolHandlersService } from './tool-handlers.service';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('AiService', () => {
  let service: AiService;
  const configMock = { get: jest.fn() } as unknown as ConfigService;
  const toolHandlersMock = {
    handleToolCall: jest.fn(),
  } as unknown as ToolHandlersService;

  beforeEach(() => {
    (configMock.get as jest.Mock).mockReturnValue('test-openai-key');
    service = new AiService(configMock, toolHandlersMock);
    mockedAxios.post.mockReset();
    (toolHandlersMock.handleToolCall as jest.Mock).mockReset();
  });

  it('devuelve message cuando OpenAI responde con texto', async () => {
    mockedAxios.post.mockResolvedValue({
      data: {
        choices: [{ message: { content: 'Hola, te ayudo con la evaluación' }, finish_reason: 'stop' }],
      },
    });

    const res = await service.callOpenAI({ input: 'Ayúdame a crear una evaluación', messages: [] });
    expect(mockedAxios.post).toHaveBeenCalled();
    expect(res.message).toBe('Hola, te ayudo con la evaluación');
    expect(res.actions).toEqual([]);
  });

  it('procesa tool_calls y devuelve actions', async () => {
    // First call returns tool_calls
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        choices: [
          {
            message: {
              tool_calls: [
                {
                  id: 'call_123',
                  function: {
                    name: 'select_food_type',
                    arguments: JSON.stringify({ foodTypeId: '1', foodTypeName: 'Cerveza' }),
                  },
                },
              ],
            },
          },
        ],
      },
    });

    // Mock tool handler response
    (toolHandlersMock.handleToolCall as jest.Mock).mockResolvedValue({
      type: 'action',
      action: 'select_food_type',
      params: { foodTypeId: '1', foodTypeName: 'Cerveza' },
      requiresConfirmation: true,
      description: 'Seleccionar "Cerveza" como tipo de alimento',
    });

    // Second call (after tool response) returns final message
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        choices: [
          {
            message: { content: '¿Quieres que seleccione Cerveza?' },
          },
        ],
      },
    });

    const res = await service.callOpenAI({ input: 'Quiero evaluar cerveza', messages: [] });

    expect(toolHandlersMock.handleToolCall).toHaveBeenCalledWith(
      'select_food_type',
      { foodTypeId: '1', foodTypeName: 'Cerveza' },
      undefined,
    );
    expect(res.message).toBe('¿Quieres que seleccione Cerveza?');
    expect(res.actions).toHaveLength(1);
    expect(res.actions[0].type).toBe('select_food_type');
    expect(res.actions[0].requiresConfirmation).toBe(true);
  });

  it('lanza error si no hay OPENAI_API_KEY', async () => {
    (configMock.get as jest.Mock).mockReturnValueOnce(undefined);
    const s = new AiService(configMock, toolHandlersMock);
    await expect(s.callOpenAI({ input: 'test', messages: [] })).rejects.toThrow('OPENAI_API_KEY');
  });
});
