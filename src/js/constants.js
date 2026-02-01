// Estados permitidos del pedido (orden lógico del negocio)
export const ORDER_STATUSES = [
  "CREADO",
  "PRODUCCION",
  "LISTO",
];

// Metadata de cada estado (UI cliente)
export const STATUS_META = {
  CREADO: {
    label: "Creado",
    desc: "Orden recibida.",
  },

  PRODUCCION: {
    label: "Producción en curso",
    desc: "Fabricando tu pedido.",
  },

  LISTO: {
    label: "Listo",
    desc: "Tu pedido está listo para salir.",
  },
};
