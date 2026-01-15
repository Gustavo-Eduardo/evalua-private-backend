import { Test, TestingModule } from '@nestjs/testing';
import { RespuestasService } from './respuestas.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { CreateRespuestaDto } from './dto/create-respuesta.dto';

describe('RespuestasService - Answer Submission Module', () => {
  let service: RespuestasService;
  let prismaService: PrismaService;

  const mockUserId = 'test-user-id';
  const mockEvaluacionId = 'evaluacion-test-id';
  const mockEvaluacionCualidadId = 'eval-cual-id';

  const mockPrismaService = {
    evaluacion: {
      findUnique: jest.fn(),
      update: jest.fn(),
    },
    respuesta: {
      create: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      count: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RespuestasService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<RespuestasService>(RespuestasService);
    prismaService = module.get<PrismaService>(PrismaService);

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('Weak Normal Tests', () => {
    it('should save response for evaluation ID 1 with valid scores successfully', async () => {
      // Arrange
      const createDto: CreateRespuestaDto = {
        evaluacionId: '1',
        identificadorEvaluado: 'Sample 1',
        comentario: 'Good quality',
        cualidades: [
          {
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: 4,
            noApropiado: false,
          },
        ],
      };

      const mockEvaluacion = {
        id: '1',
        nombre: 'Test Evaluation',
        estado: 'ACTIVA',
        tipoEscala: 'ESTRELLAS_5',
        usuarioId: mockUserId,
        tipoAlimento: { nombre: 'Wine' },
      };

      const mockRespuesta = {
        id: 'resp-1',
        evaluacionId: '1',
        identificadorEvaluado: 'Sample 1',
        comentario: 'Good quality',
        respuestasCualidades: [
          {
            id: 'resp-cual-1',
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: 4,
            noApropiado: false,
            evaluacionCualidad: {
              cualidad: {
                nombre: 'Aroma',
              },
            },
          },
        ],
        createdAt: new Date(),
      };

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.create.mockResolvedValue(mockRespuesta);
      mockPrismaService.evaluacion.update.mockResolvedValue(mockEvaluacion);

      // Act
      const result = await service.create(createDto, '127.0.0.1', 'test-agent');

      // Assert
      expect(result).toBeDefined();
      expect(result.identificadorEvaluado).toBe('Sample 1');
      expect(result.evaluacionId).toBe('1');
    });

    it('should save response for evaluation ID 25 with valid scores successfully', async () => {
      // Arrange
      const createDto: CreateRespuestaDto = {
        evaluacionId: '25',
        identificadorEvaluado: 'Sample 25',
        comentario: 'Excellent',
        cualidades: [
          {
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: 5,
            noApropiado: false,
          },
        ],
      };

      const mockEvaluacion = {
        id: '25',
        nombre: 'Test Evaluation 25',
        estado: 'ACTIVA',
        tipoEscala: 'ESTRELLAS_5',
        usuarioId: mockUserId,
        tipoAlimento: { nombre: 'Coffee' },
      };

      const mockRespuesta = {
        id: 'resp-25',
        evaluacionId: '25',
        identificadorEvaluado: 'Sample 25',
        comentario: 'Excellent',
        respuestasCualidades: [
          {
            id: 'resp-cual-25',
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: 5,
            noApropiado: false,
            evaluacionCualidad: {
              cualidad: {
                nombre: 'Flavor',
              },
            },
          },
        ],
        createdAt: new Date(),
      };

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.create.mockResolvedValue(mockRespuesta);
      mockPrismaService.evaluacion.update.mockResolvedValue(mockEvaluacion);

      // Act
      const result = await service.create(createDto);

      // Assert
      expect(result).toBeDefined();
      expect(result.identificadorEvaluado).toBe('Sample 25');
      expect(result.evaluacionId).toBe('25');
    });
  });

  describe('Weak Robust Tests', () => {
    it('should throw error for invalid evaluation ID (-1)', async () => {
      // Arrange
      const createDto: CreateRespuestaDto = {
        evaluacionId: '-1',
        identificadorEvaluado: 'Sample',
        comentario: 'Test',
        cualidades: [
          {
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: 4,
            noApropiado: false,
          },
        ],
      };

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(service.create(createDto)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw error when scores are missing', async () => {
      // Arrange
      const createDto: CreateRespuestaDto = {
        evaluacionId: '5',
        identificadorEvaluado: 'Sample',
        comentario: 'Test',
        cualidades: [], // Missing scores
      };

      const mockEvaluacion = {
        id: '5',
        nombre: 'Test',
        estado: 'ACTIVA',
        tipoEscala: 'ESTRELLAS_5',
        usuarioId: mockUserId,
        tipoAlimento: { nombre: 'Test' },
      };

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );

      // Simulate error for missing values
      mockPrismaService.respuesta.create.mockRejectedValue(
        new BadRequestException('Se requieren valoraciones'),
      );

      // Act & Assert
      await expect(service.create(createDto)).rejects.toThrow();
    });

    it('should throw error for non-numeric evaluation ID', async () => {
      // Arrange
      const createDto: CreateRespuestaDto = {
        evaluacionId: 'abc',
        identificadorEvaluado: 'Sample',
        comentario: 'Test',
        cualidades: [
          {
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: 5,
            noApropiado: false,
          },
        ],
      };

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(service.create(createDto)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('Strong Normal Tests', () => {
    it('Case 1: should successfully submit response for evaluation ID 17 with full valid scores', async () => {
      // Arrange
      const createDto: CreateRespuestaDto = {
        evaluacionId: '17',
        identificadorEvaluado: 'Sample 17',
        comentario: 'Complete evaluation',
        cualidades: [
          {
            evaluacionCualidadId: 'cual-1',
            valoracion: 5,
            noApropiado: false,
          },
          {
            evaluacionCualidadId: 'cual-2',
            valoracion: 4,
            noApropiado: false,
          },
          {
            evaluacionCualidadId: 'cual-3',
            valoracion: 3,
            noApropiado: false,
          },
        ],
      };

      const mockEvaluacion = {
        id: '17',
        nombre: 'Comprehensive Test',
        estado: 'ACTIVA',
        tipoEscala: 'ESTRELLAS_5',
        usuarioId: mockUserId,
        tipoAlimento: { nombre: 'Wine' },
      };

      const mockRespuesta = {
        id: 'resp-17',
        evaluacionId: '17',
        identificadorEvaluado: 'Sample 17',
        comentario: 'Complete evaluation',
        respuestasCualidades: createDto.cualidades.map((c, index) => ({
          id: `resp-cual-${index}`,
          evaluacionCualidadId: c.evaluacionCualidadId,
          valoracion: c.valoracion,
          noApropiado: false,
          evaluacionCualidad: {
            cualidad: {
              nombre: `Quality ${index}`,
            },
          },
        })),
        createdAt: new Date(),
      };

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.create.mockResolvedValue(mockRespuesta);
      mockPrismaService.evaluacion.update.mockResolvedValue(mockEvaluacion);

      // Act
      const result = await service.create(createDto);

      // Assert
      expect(result).toBeDefined();
      expect(result.evaluacionId).toBe('17');
      expect(result.respuestasCualidades.length).toBe(3);
    });

    it('Case 2: should successfully submit response for evaluation ID 220 with mixed valid values', async () => {
      // Arrange
      const createDto: CreateRespuestaDto = {
        evaluacionId: '220',
        identificadorEvaluado: 'Sample 220',
        comentario: 'Mixed scores',
        cualidades: [
          {
            evaluacionCualidadId: 'cual-1',
            valoracion: 1,
            noApropiado: false,
          },
          {
            evaluacionCualidadId: 'cual-2',
            valoracion: 5,
            noApropiado: false,
          },
        ],
      };

      const mockEvaluacion = {
        id: '220',
        nombre: 'Mixed Test',
        estado: 'EN_PROGRESO',
        tipoEscala: 'ESTRELLAS_5',
        usuarioId: mockUserId,
        tipoAlimento: { nombre: 'Beer' },
      };

      const mockRespuesta = {
        id: 'resp-220',
        evaluacionId: '220',
        identificadorEvaluado: 'Sample 220',
        comentario: 'Mixed scores',
        respuestasCualidades: createDto.cualidades.map((c, index) => ({
          id: `resp-cual-${index}`,
          evaluacionCualidadId: c.evaluacionCualidadId,
          valoracion: c.valoracion,
          noApropiado: false,
          evaluacionCualidad: {
            cualidad: {
              nombre: `Quality ${index}`,
            },
          },
        })),
        createdAt: new Date(),
      };

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.create.mockResolvedValue(mockRespuesta);

      // Act
      const result = await service.create(createDto);

      // Assert
      expect(result).toBeDefined();
      expect(result.evaluacionId).toBe('220');
    });

    it('Case 3: should successfully submit response for evaluation ID 5 with minimal valid set', async () => {
      // Arrange
      const createDto: CreateRespuestaDto = {
        evaluacionId: '5',
        identificadorEvaluado: 'Sample 5',
        comentario: undefined,
        cualidades: [
          {
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: 3,
            noApropiado: false,
          },
        ],
      };

      const mockEvaluacion = {
        id: '5',
        nombre: 'Minimal Test',
        estado: 'ACTIVA',
        tipoEscala: 'ESTRELLAS_5',
        usuarioId: mockUserId,
        tipoAlimento: { nombre: 'Cheese' },
      };

      const mockRespuesta = {
        id: 'resp-5',
        evaluacionId: '5',
        identificadorEvaluado: 'Sample 5',
        comentario: null,
        respuestasCualidades: [
          {
            id: 'resp-cual-1',
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: 3,
            noApropiado: false,
            evaluacionCualidad: {
              cualidad: {
                nombre: 'Taste',
              },
            },
          },
        ],
        createdAt: new Date(),
      };

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.create.mockResolvedValue(mockRespuesta);
      mockPrismaService.evaluacion.update.mockResolvedValue(mockEvaluacion);

      // Act
      const result = await service.create(createDto);

      // Assert
      expect(result).toBeDefined();
      expect(result.evaluacionId).toBe('5');
    });
  });

  describe('Strong Robust Tests', () => {
    it('should reject when both evaluation ID and scores are missing', async () => {
      // Arrange
      const createDto: CreateRespuestaDto = {
        evaluacionId: '',
        identificadorEvaluado: '',
        comentario: undefined,
        cualidades: [],
      };

      // Act & Assert
      // Empty evaluation ID will cause lookup to fail
      mockPrismaService.evaluacion.findUnique.mockResolvedValue(null);
      await expect(service.create(createDto)).rejects.toThrow();
    });

    it('should reject evaluation with overflow ID and invalid score values', async () => {
      // Arrange
      const createDto: CreateRespuestaDto = {
        evaluacionId: '999999',
        identificadorEvaluado: 'Sample',
        comentario: 'Test',
        cualidades: [
          {
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: -10, // Invalid negative
            noApropiado: false,
          },
          {
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: 200, // Invalid overflow
            noApropiado: false,
          },
          {
            evaluacionCualidadId: mockEvaluacionCualidadId,
            valoracion: 300, // Invalid overflow
            noApropiado: false,
          },
        ],
      };

      const mockEvaluacion = {
        id: '999999',
        nombre: 'Test',
        estado: 'ACTIVA',
        tipoEscala: 'ESTRELLAS_5',
        usuarioId: mockUserId,
        tipoAlimento: { nombre: 'Test' },
      };

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );

      // Act & Assert
      // Invalid valoracion values should be caught
      await expect(service.create(createDto)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
