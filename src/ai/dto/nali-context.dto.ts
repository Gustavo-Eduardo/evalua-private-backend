export interface NaliContext {
  currentStep?: 'tipo-alimento' | 'categorias' | 'confirmacion' | 'dashboard' | null;
  currentPage?: string;
  evaluationDraft?: {
    tipoAlimentoId?: string;
    tipoAlimentoNombre?: string;
    categorias?: Array<{
      title: string;
      items: string[];
      categoriaId: string;
      cualidadIds: string[];
    }>;
    nombre?: string;
  };
  userId?: string;
}

export interface NaliAction {
  type: string;
  params: Record<string, any>;
  requiresConfirmation: boolean;
  description: string;
}

export interface ToolResponse {
  type: 'data' | 'action' | 'error';
  data?: any;
  action?: string;
  params?: Record<string, any>;
  requiresConfirmation?: boolean;
  description?: string;
  message?: string;
}
