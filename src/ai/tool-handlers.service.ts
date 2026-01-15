import { Injectable, Logger } from '@nestjs/common';
import { TiposAlimentoService } from '../tipos-alimento/tipos-alimento.service';
import { CategoriasEvaluacionService } from '../categorias-evaluacion/categorias-evaluacion.service';
import { NaliContext, ToolResponse } from './dto/nali-context.dto';

@Injectable()
export class ToolHandlersService {
  private readonly logger = new Logger(ToolHandlersService.name);

  constructor(
    private readonly tiposAlimentoService: TiposAlimentoService,
    private readonly categoriasService: CategoriasEvaluacionService,
  ) {}

  async handleToolCall(
    toolName: string,
    args: Record<string, any>,
    context?: NaliContext,
  ): Promise<ToolResponse> {
    this.logger.log(`🔧 Tool call: ${toolName}`);
    this.logger.log(`🔧 Args: ${JSON.stringify(args, null, 2)}`);

    switch (toolName) {
      case 'get_food_types':
        return this.getFoodTypes();

      case 'get_categories_for_food':
        return this.getCategoriesForFood(args.foodTypeName, context?.userId);

      case 'select_food_type':
        return {
          type: 'action',
          action: 'select_food_type',
          params: {
            foodTypeId: args.foodTypeId,
            foodTypeName: args.foodTypeName,
          },
          requiresConfirmation: true,
          description: `Seleccionar "${args.foodTypeName}" como tipo de alimento`,
        };

      case 'select_categories':
        this.logger.log(`🔧 select_categories - Categories received from LLM:`);
        this.logger.log(JSON.stringify(args.categories, null, 2));
        return {
          type: 'action',
          action: 'select_categories',
          params: {
            categories: args.categories,
          },
          requiresConfirmation: true,
          description: `Seleccionar ${args.categories?.length || 0} categorías para la evaluación`,
        };

      case 'navigate_to_step':
        const stepNames: Record<string, string> = {
          'tipo-alimento': 'selección de tipo de alimento',
          'categorias': 'selección de categorías',
          'confirmacion': 'confirmación',
        };
        return {
          type: 'action',
          action: 'navigate_to_step',
          params: { step: args.step },
          requiresConfirmation: false,
          description: `Navegar al paso de ${stepNames[args.step] || args.step}`,
        };

      case 'set_evaluation_name':
        return {
          type: 'action',
          action: 'set_evaluation_name',
          params: { name: args.name },
          requiresConfirmation: false,
          description: `Establecer nombre de evaluación: "${args.name}"`,
        };

      case 'create_evaluation':
        return {
          type: 'action',
          action: 'create_evaluation',
          params: { confirm: args.confirm },
          requiresConfirmation: true,
          description: 'Crear la evaluación con las selecciones actuales',
        };

      case 'suggest_category':
        return {
          type: 'data',
          data: { suggestion: args.suggestion },
          message: `Sugerencia de categoría: ${args.suggestion}`,
        };

      case 'confirm_category':
        return {
          type: 'data',
          data: { confirmed: args.confirm },
          message: args.confirm
            ? 'Usuario confirmó la selección'
            : 'Usuario rechazó la selección',
        };

      default:
        this.logger.warn(`Unknown tool: ${toolName}`);
        return {
          type: 'error',
          message: `Herramienta desconocida: ${toolName}`,
        };
    }
  }

  private async getFoodTypes(): Promise<ToolResponse> {
    try {
      const categories = await this.tiposAlimentoService.getCategoriesWithTypes();

      // Format for the AI to understand
      const formatted = categories.map((cat) => ({
        categoria: cat.nombre,
        tipos: cat.tiposAlimento.map((t) => ({
          id: t.id,
          nombre: t.nombre,
          icono: t.icono,
        })),
      }));

      return {
        type: 'data',
        data: formatted,
        message: `Encontrados ${categories.length} categorías de alimentos con sus tipos`,
      };
    } catch (error) {
      this.logger.error('Error fetching food types:', error);
      return {
        type: 'error',
        message: 'Error al obtener los tipos de alimento',
      };
    }
  }

  private async getCategoriesForFood(
    foodTypeName: string,
    userId?: string,
  ): Promise<ToolResponse> {
    try {
      const result = await this.categoriasService.findByTipoAlimentoNombre(
        foodTypeName,
        userId,
      );

      return {
        type: 'data',
        data: {
          recomendadas: result.recomendadas,
          otras: result.otras,
          personalizadas: result.personalizadas || [],
        },
        message: `Encontradas ${result.recomendadas.length} categorías recomendadas y ${result.otras.length} otras categorías para ${foodTypeName}`,
      };
    } catch (error) {
      this.logger.error(`Error fetching categories for ${foodTypeName}:`, error);
      return {
        type: 'error',
        message: `Error al obtener las categorías para ${foodTypeName}`,
      };
    }
  }
}
