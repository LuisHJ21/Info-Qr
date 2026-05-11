import Cliente from "./Cliente";

export const ConsultarResumenTraza = async (
  traza: string,
  articulo: string,
) => {
  try {
    const datos = {
      operacion: "resumen",
      codigoTraza: traza,
      codigoArticulo: articulo,
    };

    const url = `/traza`;
    const peticion = await Cliente.post(url, datos);

    return peticion.data;
  } catch (error: any) {}
};
