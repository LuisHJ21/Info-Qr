import { DesencriptarCodigo } from "@/core/services/General.service";
import { dataQr } from "@/infraestructure/interfaces";

export const validarNewTrazabilidad = (codigo: string) => {
  // const regex = /^(E|I)(0|1|2)\d{2}-(\d{6})-(D|N)-\d{4}$/;
  console.log(codigo);
  const regex = /^(E|I)\d{3}-(\d{6})-(D|N)-\d{4}$/;

  if (!regex.test(codigo.trim())) {
    return false;
  }

  // Validar fecha (ddmmyy)
  const partes = codigo.split("-");
  const fecha = partes[1];

  const dia = parseInt(fecha.substring(0, 2), 10);
  const mes = parseInt(fecha.substring(2, 4), 10);
  const anio = parseInt(fecha.substring(4, 6), 10);

  // Convertimos a año completo (opcional: 20xx)
  const anioCompleto = 2000 + anio;

  const fechaObj = new Date(anioCompleto, mes - 1, dia);

  // Validación real de fecha
  if (
    fechaObj.getFullYear() !== anioCompleto ||
    fechaObj.getMonth() !== mes - 1 ||
    fechaObj.getDate() !== dia
  ) {
    return false;
  }

  return true;
};

export const desencriptarQRtext = async (textQr: string) => {
  const partes = textQr.split("=");
  const qrEncrypted = partes[0];

  const desencriptado = await DesencriptarCodigo(qrEncrypted);

  if (desencriptado.result !== "success") {
    return false;
  }
  //console.log(desencriptado);
  return desencriptado.qr;
};

export const ExtraerData = (qrCode: string) => {
  const codigoArt = qrCode.split("|")[0] ? qrCode.split("|")[0].trim() : "";
  const ot = qrCode.split("|")[1] ? qrCode.split("|")[1].trim() : "";
  const fechaProd = qrCode.split("|")[2] ? qrCode.split("|")[2].trim() : "";
  const traza = qrCode.split("|")[3] ? qrCode.split("|")[3].trim() : "";
  const lote = qrCode.split("|")[4] ? qrCode.split("|")[4].trim() : "";

  const detalle: dataQr = {
    codigoArt: codigoArt,
    ot: ot,
    fechaProd: fechaProd,
    traza: traza,
    lote: lote,
  };
  return detalle;
};
