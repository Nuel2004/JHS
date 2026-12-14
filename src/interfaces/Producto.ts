export type CategoriaProducto = 'Palma' | 'Traje' | 'Productos oficiales';

export interface Producto {
  id: number;
  nombre: string;
  descripcion: string | null;
  precio: number;
  stock: number;
  categoria: CategoriaProducto | null;
  imagen_url: string | null;
  activo: boolean;
}

export interface Pedido {
  id: number;
  hermano_id: number;
  producto_id: number;
  cantidad: number;
  total: number;
  estado: 'pendiente' | 'pagado' | 'entregado';
  pago_id: string | null;
  fecha: string;
}

export interface ItemCarrito {
  producto: Producto;
  cantidad: number;
}

export interface ProductoCreate {
  nombre: string;
  descripcion?: string | null;
  precio: number;
  stock: number;
  categoria?: CategoriaProducto | null;
  imagen_url?: string | null;
  activo?: boolean;
}

/** Pedido con los datos relacionados que trae el panel de admin */
export interface PedidoAdmin extends Pedido {
  hermanos?: { nombre: string; apellidos: string } | null;
  productos?: { nombre: string } | null;
}
