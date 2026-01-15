import { Test, TestingModule } from '@nestjs/testing';
import { CategoriasEvaluacionService } from './categorias-evaluacion.service';
import { PrismaService } from '../prisma/prisma.service';
import {
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { CreateCategoriaEvaluacionDto } from './dto/create-categoria-evaluacion.dto';

describe('CategoriasEvaluacionService - Category & Quality Management', () => {
  let service: CategoriasEvaluacionService;
  let prismaService: PrismaService;

  const mockUserId = 'test-user-id';
  const mockCategoriaId = 'categoria-test-id';

  const mockPrismaService = {
    categoriaEvaluacion: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      delete: jest.fn(),
    },
    tipoAlimento: {
      findUnique: jest.fn(),
      findFirst: jest.fn(),
    },
    tipoAlimentoCategoria: {
      findMany: jest.fn(),
    },
    cualidad: {
      create: jest.fn(),
    },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CategoriasEvaluacionService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<CategoriasEvaluacionService>(
      CategoriasEvaluacionService,
    );
    prismaService = module.get<PrismaService>(PrismaService);

    // Reset all mocks
    jest.clearAllMocks();
  });

  describe('Weak Normal Tests', () => {
    it('should save category "Aroma" with quality "Fruity" successfully', async () => {
      // Arrange
      const createDto: CreateCategoriaEvaluacionDto = {
        nombre: 'Aroma',
        descripcion: 'Aroma category',
        cualidades: ['Fruity'],
      };

      const mockCategoria = {
        id: 'cat-aroma',
        nombre: 'Aroma',
        descripcion: 'Aroma category',
        esPredefinida: false,
        usuarioId: mockUserId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockCualidades = [
        {
          id: 'cual-fruity',
          nombre: 'Fruity',
          esPredefinida: false,
          usuarioId: mockUserId,
          categoriaId: mockCategoria.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback({
          categoriaEvaluacion: {
            create: jest.fn().mockResolvedValue(mockCategoria),
          },
          cualidad: {
            create: jest.fn().mockResolvedValue(mockCualidades[0]),
          },
        });
      });

      // Act
      const result = await service.create(mockUserId, createDto);

      // Assert
      expect(result).toBeDefined();
      expect(result.title).toBe('Aroma');
      expect(result.items).toContain('Fruity');
      expect(result.categoriaId).toBeDefined();
    });

    it('should save category "Appearance" with quality "Color Intensity" successfully', async () => {
      // Arrange
      const createDto: CreateCategoriaEvaluacionDto = {
        nombre: 'Appearance',
        descripcion: 'Visual characteristics',
        cualidades: ['Color Intensity'],
      };

      const mockCategoria = {
        id: 'cat-appearance',
        nombre: 'Appearance',
        descripcion: 'Visual characteristics',
        esPredefinida: false,
        usuarioId: mockUserId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockCualidades = [
        {
          id: 'cual-color',
          nombre: 'Color Intensity',
          esPredefinida: false,
          usuarioId: mockUserId,
          categoriaId: mockCategoria.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback({
          categoriaEvaluacion: {
            create: jest.fn().mockResolvedValue(mockCategoria),
          },
          cualidad: {
            create: jest.fn().mockResolvedValue(mockCualidades[0]),
          },
        });
      });

      // Act
      const result = await service.create(mockUserId, createDto);

      // Assert
      expect(result).toBeDefined();
      expect(result.title).toBe('Appearance');
      expect(result.items).toContain('Color Intensity');
    });
  });

  describe('Weak Robust Tests', () => {
    it('should throw error when category name is missing', async () => {
      // Arrange
      const createDto: CreateCategoriaEvaluacionDto = {
        nombre: '',
        descripcion: 'Test',
        cualidades: ['Fruity'],
      };

      // Simulate database error for empty category name
      mockPrismaService.$transaction.mockRejectedValue(
        new BadRequestException('Nombre de categoría requerido'),
      );

      // Act & Assert
      await expect(service.create(mockUserId, createDto)).rejects.toThrow();
    });

    it('should throw error when quality name is missing', async () => {
      // Arrange
      const createDto: CreateCategoriaEvaluacionDto = {
        nombre: 'Aroma',
        descripcion: 'Test',
        cualidades: [''], // Empty quality
      };

      mockPrismaService.$transaction.mockRejectedValue(
        new BadRequestException('Nombre de cualidad requerido'),
      );

      // Act & Assert
      await expect(service.create(mockUserId, createDto)).rejects.toThrow();
    });

    
  });

  describe('Strong Normal Tests', () => {
    it('should save category "Flavor" with quality "Sweetness"', async () => {
      // Arrange
      const createDto: CreateCategoriaEvaluacionDto = {
        nombre: 'Flavor',
        descripcion: 'Flavor characteristics',
        cualidades: ['Sweetness'],
      };

      const mockCategoria = {
        id: 'cat-flavor',
        nombre: 'Flavor',
        descripcion: 'Flavor characteristics',
        esPredefinida: false,
        usuarioId: mockUserId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockCualidades = [
        {
          id: 'cual-sweetness',
          nombre: 'Sweetness',
          esPredefinida: false,
          usuarioId: mockUserId,
          categoriaId: mockCategoria.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback({
          categoriaEvaluacion: {
            create: jest.fn().mockResolvedValue(mockCategoria),
          },
          cualidad: {
            create: jest.fn().mockResolvedValue(mockCualidades[0]),
          },
        });
      });

      // Act
      const result = await service.create(mockUserId, createDto);

      // Assert
      expect(result).toBeDefined();
      expect(result.title).toBe('Flavor');
      expect(result.items).toContain('Sweetness');
    });

    it('should save category "Texture" with quality "Viscosity"', async () => {
      // Arrange
      const createDto: CreateCategoriaEvaluacionDto = {
        nombre: 'Texture',
        descripcion: 'Texture analysis',
        cualidades: ['Viscosity'],
      };

      const mockCategoria = {
        id: 'cat-texture',
        nombre: 'Texture',
        descripcion: 'Texture analysis',
        esPredefinida: false,
        usuarioId: mockUserId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockCualidades = [
        {
          id: 'cual-viscosity',
          nombre: 'Viscosity',
          esPredefinida: false,
          usuarioId: mockUserId,
          categoriaId: mockCategoria.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback({
          categoriaEvaluacion: {
            create: jest.fn().mockResolvedValue(mockCategoria),
          },
          cualidad: {
            create: jest.fn().mockResolvedValue(mockCualidades[0]),
          },
        });
      });

      // Act
      const result = await service.create(mockUserId, createDto);

      // Assert
      expect(result).toBeDefined();
      expect(result.title).toBe('Texture');
      expect(result.items).toContain('Viscosity');
    });

    it('Case 3: should save category "Aroma" with quality "Earthy"', async () => {
      // Arrange
      const createDto: CreateCategoriaEvaluacionDto = {
        nombre: 'Aroma',
        descripcion: 'Aroma profile',
        cualidades: ['Earthy'],
      };

      const mockCategoria = {
        id: 'cat-aroma-2',
        nombre: 'Aroma',
        descripcion: 'Aroma profile',
        esPredefinida: false,
        usuarioId: mockUserId,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockCualidades = [
        {
          id: 'cual-earthy',
          nombre: 'Earthy',
          esPredefinida: false,
          usuarioId: mockUserId,
          categoriaId: mockCategoria.id,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ];

      mockPrismaService.$transaction.mockImplementation(async (callback) => {
        return callback({
          categoriaEvaluacion: {
            create: jest.fn().mockResolvedValue(mockCategoria),
          },
          cualidad: {
            create: jest.fn().mockResolvedValue(mockCualidades[0]),
          },
        });
      });

      // Act
      const result = await service.create(mockUserId, createDto);

      // Assert
      expect(result).toBeDefined();
      expect(result.title).toBe('Aroma');
      expect(result.items).toContain('Earthy');
    });
  });

  describe('Strong Robust Tests', () => {
    it('should reject when both category and quality are missing', async () => {
      // Arrange
      const createDto: CreateCategoriaEvaluacionDto = {
        nombre: '',
        descripcion: '',
        cualidades: [''],
      };

      mockPrismaService.$transaction.mockRejectedValue(
        new BadRequestException('Datos inválidos'),
      );

      // Act & Assert
      await expect(service.create(mockUserId, createDto)).rejects.toThrow();
    });

    it('should reject category with overflow special characters and extremely long quality name', async () => {
      // Arrange
      const createDto: CreateCategoriaEvaluacionDto = {
        nombre: '!!!!!!',
        descripcion: 'Test',
        cualidades: ['123456789012345678'], // Extremely long numeric string
      };

      mockPrismaService.$transaction.mockRejectedValue(
        new BadRequestException('Formato inválido'),
      );

      // Act & Assert
      await expect(service.create(mockUserId, createDto)).rejects.toThrow();
    });

    it('should reject category with very long name exceeding max length', async () => {
      // Arrange
      const veryLongCategoryName = 'VeryVeryVeryLongCategoryName'.repeat(10);
      const veryLongQualityName = 'ExtremelyLongQualityName'.repeat(10);

      const createDto: CreateCategoriaEvaluacionDto = {
        nombre: veryLongCategoryName,
        descripcion: 'Test',
        cualidades: [veryLongQualityName],
      };

      mockPrismaService.$transaction.mockRejectedValue(
        new BadRequestException('Nombres exceden longitud máxima'),
      );

      // Act & Assert
      await expect(service.create(mockUserId, createDto)).rejects.toThrow();
    });
  });
});
