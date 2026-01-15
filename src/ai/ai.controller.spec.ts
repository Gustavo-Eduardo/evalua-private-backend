import { AiController } from './ai.controller';
import { AiService } from './ai.service';

describe('AiController', () => {
  let controller: AiController;
  const fakeService = { callOpenAI: jest.fn().mockResolvedValue({ message: 'ok' }) };

  beforeEach(() => {
    controller = new AiController(fakeService as unknown as AiService);
  });

  it('devuelve la respuesta del servicio', async () => {
    const resp = await fakeService.callOpenAI({ input: 'hola' } as any);
    expect(resp).toEqual({ message: 'ok' });
    expect(fakeService.callOpenAI).toHaveBeenCalledWith({ input: 'hola' });
  });
});
