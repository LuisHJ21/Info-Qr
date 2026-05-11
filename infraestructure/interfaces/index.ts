export interface dataQr {
  codigoArt: string;
  ot: string;
  fechaProd: string;
  traza: string;
  lote: string;
}

export interface resumenTraza {
  codigoTraza: string;
  proceso: string;
  descProceso:string;
  codigoActual: string;
  descripcionActual: string;
  pesoActual: string;
  codigoOrigen: string;
  descripcionOrigen: string;
  fechaProduccion: string;
  fechaProceso:string
}

export interface errorPet {
  error: string;
}