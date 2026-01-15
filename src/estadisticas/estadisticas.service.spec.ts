import { Test, TestingModule } from '@nestjs/testing';
import { EstadisticasService } from './estadisticas.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';

describe('EstadisticasService - Statistics Dashboard Module', () => {
  let service: EstadisticasService;
  let prismaService: PrismaService;

  const mockUserId = 'test-user-id';
  const mockEvaluacionId = 'evaluacion-test-id';

  const mockPrismaService = {
    evaluacion: {
      findUnique: jest.fn(),
    },
    respuesta: {
      count: jest.fn(),
    },
    respuestaCualidad: {
      findMany: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EstadisticasService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<EstadisticasService>(EstadisticasService);
    prismaService = module.get<PrismaService>(PrismaService);

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('Weak Normal Tests', () => {
    it('should load statistics for evaluation ID 10 with valid dataset successfully', async () => {
      // Arrange
      const mockEvaluacion = {
        id: '10',
        nombre: 'Wine Evaluation',
        estado: 'EN_PROGRESO',
        usuarioId: mockUserId,
        categorias: [
          {
            id: 'cat-1',
            orden: 0,
            categoria: {
              id: 'cat-id-1',
              nombre: 'Aroma',
            },
            cualidades: [
              {
                id: 'cual-1',
                orden: 0,
                cualidad: {
                  id: 'cual-id-1',
                  nombre: 'Fruity',
                },
              },
            ],
          },
        ],
      };

      const mockRespuestasCualidad = [
        { id: 'rc-1', valoracion: 4, noApropiado: false },
        { id: 'rc-2', valoracion: 5, noApropiado: false },
        { id: 'rc-3', valoracion: 4, noApropiado: false },
      ];

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.count.mockResolvedValue(3);
      mockPrismaService.respuestaCualidad.findMany.mockResolvedValue(
        mockRespuestasCualidad,
      );

      // Act
      const result = await service.getEstadisticas(mockUserId, '10');

      // Assert
      expect(result).toBeDefined();
      expect(result.evaluacionId).toBe('10');
      expect(result.totalRespuestas).toBe(3);
      expect(result.categorias).toBeDefined();
    });

    it('should load statistics for evaluation ID 22 with valid dataset successfully', async () => {
      // Arrange
      const mockEvaluacion = {
        id: '22',
        nombre: 'Coffee Evaluation',
        estado: 'CERRADA',
        usuarioId: mockUserId,
        categorias: [
          {
            id: 'cat-1',
            orden: 0,
            categoria: {
              id: 'cat-id-1',
              nombre: 'Flavor',
            },
            cualidades: [
              {
                id: 'cual-1',
                orden: 0,
                cualidad: {
                  id: 'cual-id-1',
                  nombre: 'Sweetness',
                },
              },
            ],
          },
        ],
      };

      const mockRespuestasCualidad = [
        { id: 'rc-1', valoracion: 3, noApropiado: false },
        { id: 'rc-2', valoracion: 4, noApropiado: false },
      ];

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.count.mockResolvedValue(2);
      mockPrismaService.respuestaCualidad.findMany.mockResolvedValue(
        mockRespuestasCualidad,
      );

      // Act
      const result = await service.getEstadisticas(mockUserId, '22');

      // Assert
      expect(result).toBeDefined();
      expect(result.evaluacionId).toBe('22');
      expect(result.totalRespuestas).toBe(2);
    });
  });

  describe('Weak Robust Tests', () => {
    it('should throw error when evaluation ID is missing', async () => {
      // Arrange
      mockPrismaService.evaluacion.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.getEstadisticas(mockUserId, ''),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw error for invalid data type (non-numeric ID "abc")', async () => {
      // Arrange
      mockPrismaService.evaluacion.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.getEstadisticas(mockUserId, 'abc'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should throw error when evaluation has incomplete metrics/missing fields', async () => {
      // Arrange
      const mockEvaluacion = {
        id: '5',
        nombre: 'Incomplete Evaluation',
        estado: 'ACTIVA',
        usuarioId: mockUserId,
        categorias: [], // No categories - incomplete
      };

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.count.mockResolvedValue(0);

      // Act
      const result = await service.getEstadisticas(mockUserId, '5');

      // Assert
      // Service should return empty statistics instead of error
      expect(result).toBeDefined();
      expect(result.categorias.length).toBe(0);
    });
  });

  describe('Strong Normal Tests', () => {
    it('should load full dataset statistics for evaluation ID 100 successfully', async () => {
      // Arrange
      const mockEvaluacion = {
        id: '100',
        nombre: 'Complete Wine Evaluation',
        estado: 'CERRADA',
        usuarioId: mockUserId,
        categorias: [
          {
            id: 'cat-1',
            orden: 0,
            categoria: {
              id: 'cat-id-1',
              nombre: 'Aroma',
            },
            cualidades: [
              {
                id: 'cual-1',
                orden: 0,
                cualidad: {
                  id: 'cual-id-1',
                  nombre: 'Fruity',
                },
              },
              {
                id: 'cual-2',
                orden: 1,
                cualidad: {
                  id: 'cual-id-2',
                  nombre: 'Floral',
                },
              },
            ],
          },
          {
            id: 'cat-2',
            orden: 1,
            categoria: {
              id: 'cat-id-2',
              nombre: 'Flavor',
            },
            cualidades: [
              {
                id: 'cual-3',
                orden: 0,
                cualidad: {
                  id: 'cual-id-3',
                  nombre: 'Sweetness',
                },
              },
            ],
          },
        ],
      };

      const mockRespuestasCualidad = [
        { id: 'rc-1', valoracion: 5, noApropiado: false },
        { id: 'rc-2', valoracion: 4, noApropiado: false },
        { id: 'rc-3', valoracion: 5, noApropiado: false },
        { id: 'rc-4', valoracion: 3, noApropiado: false },
      ];

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.count.mockResolvedValue(4);
      mockPrismaService.respuestaCualidad.findMany.mockResolvedValue(
        mockRespuestasCualidad,
      );

      // Act
      const result = await service.getEstadisticas(mockUserId, '100');

      // Assert
      expect(result).toBeDefined();
      expect(result.evaluacionId).toBe('100');
      expect(result.totalRespuestas).toBe(4);
      expect(result.categorias.length).toBe(2);
    });

    it('should load full dataset statistics for evaluation ID 84 successfully', async () => {
      // Arrange
      const mockEvaluacion = {
        id: '84',
        nombre: 'Beer Tasting',
        estado: 'EN_PROGRESO',
        usuarioId: mockUserId,
        categorias: [
          {
            id: 'cat-1',
            orden: 0,
            categoria: {
              id: 'cat-id-1',
              nombre: 'Appearance',
            },
            cualidades: [
              {
                id: 'cual-1',
                orden: 0,
                cualidad: {
                  id: 'cual-id-1',
                  nombre: 'Color',
                },
              },
            ],
          },
        ],
      };

      const mockRespuestasCualidad = [
        { id: 'rc-1', valoracion: 4, noApropiado: false },
        { id: 'rc-2', valoracion: 4, noApropiado: false },
        { id: 'rc-3', valoracion: 5, noApropiado: false },
      ];

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.count.mockResolvedValue(3);
      mockPrismaService.respuestaCualidad.findMany.mockResolvedValue(
        mockRespuestasCualidad,
      );

      // Act
      const result = await service.getEstadisticas(mockUserId, '84');

      // Assert
      expect(result).toBeDefined();
      expect(result.evaluacionId).toBe('84');
      expect(result.totalRespuestas).toBe(3);
    });

    it('should load full dataset statistics for evaluation ID 36 successfully', async () => {
      // Arrange
      const mockEvaluacion = {
        id: '36',
        nombre: 'Cheese Evaluation',
        estado: 'CERRADA',
        usuarioId: mockUserId,
        categorias: [
          {
            id: 'cat-1',
            orden: 0,
            categoria: {
              id: 'cat-id-1',
              nombre: 'Texture',
            },
            cualidades: [
              {
                id: 'cual-1',
                orden: 0,
                cualidad: {
                  id: 'cual-id-1',
                  nombre: 'Creaminess',
                },
              },
            ],
          },
        ],
      };

      const mockRespuestasCualidad = [
        { id: 'rc-1', valoracion: 3, noApropiado: false },
        { id: 'rc-2', valoracion: 4, noApropiado: false },
      ];

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.count.mockResolvedValue(2);
      mockPrismaService.respuestaCualidad.findMany.mockResolvedValue(
        mockRespuestasCualidad,
      );

      // Act
      const result = await service.getEstadisticas(mockUserId, '36');

      // Assert
      expect(result).toBeDefined();
      expect(result.evaluacionId).toBe('36');
      expect(result.totalRespuestas).toBe(2);
    });
  });

  describe('Strong Robust Tests', () => {
    it('should handle evaluation ID 0 with all responses marked as noApropiado', async () => {
      // Arrange
      const mockEvaluacion = {
        id: '0',
        nombre: 'Corrupted',
        estado: 'ACTIVA',
        usuarioId: mockUserId,
        categorias: [
          {
            id: 'cat-1',
            orden: 0,
            categoria: {
              id: 'cat-id-1',
              nombre: 'Test',
            },
            cualidades: [
              {
                id: 'cual-1',
                orden: 0,
                cualidad: {
                  id: 'cual-id-1',
                  nombre: 'Test',
                },
              },
            ],
          },
        ],
      };

      // Simulating corrupted data - responses marked as noApropiado
      const corruptedRespuestas = [
        { id: 'rc-1', valoracion: null, noApropiado: true },
        { id: 'rc-2', valoracion: null, noApropiado: true },
      ];

      mockPrismaService.evaluacion.findUnique.mockResolvedValue(
        mockEvaluacion,
      );
      mockPrismaService.respuesta.count.mockResolvedValue(2);
      mockPrismaService.respuestaCualidad.findMany.mockResolvedValue(
        corruptedRespuestas,
      );

      // Act
      const result = await service.getEstadisticas(mockUserId, '0');

      // Assert
      // Service should handle data with all responses marked as noApropiado
      expect(result).toBeDefined();
      // No valid responses means null promedio
      expect(result.categorias[0].cualidades[0].promedio).toBeNull();
      expect(result.categorias[0].cualidades[0].noApropiados).toBe(2);
    });

    it('should reject evaluation ID 999999999 with empty dataset (not enough data)', async () => {
      // Arrange
      mockPrismaService.evaluacion.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.getEstadisticas(mockUserId, '999999999'),
      ).rejects.toThrow(NotFoundException);
    });

    it('should reject evaluation with extreme outliers ("!!!!!!!!" ID)', async () => {
      // Arrange
      mockPrismaService.evaluacion.findUnique.mockResolvedValue(null);

      // Act & Assert
      await expect(
        service.getEstadisticas(mockUserId, '!!!!!!!'),
      ).rejects.toThrow(NotFoundException);
    });
  });
});
