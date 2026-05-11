import { ConsultarResumenTraza } from "@/core/services/Traza.service";
import { errorPet, resumenTraza } from "@/infraestructure/interfaces";
import { desencriptarQRtext, ExtraerData } from "@/presentation/utils";
import { Calendar, QrCode, RefreshCcw, Weight } from "lucide-react-native";
import React, { useEffect, useRef, useState } from "react";
import { Text, TextInput, TouchableOpacity, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const QrInterface = () => {
  const [inputValue, setInputValue] = useState("");
  const [scannedData, setScannedData] = useState<resumenTraza | null>(null);
  const [isWaiting, setIsWaiting] = useState(true);
  const [error, setError] = useState("");

  const inputRef = useRef<TextInput>(null);

  const safeArea = useSafeAreaInsets();

  const opacity = useSharedValue(1);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.2, { duration: 1000 }), -1, true);
  }, []);

  const pulseAnimationStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  useEffect(() => {
    const refoco = setInterval(() => {
      if (isWaiting) {
        inputRef.current?.focus();
      }
    }, 500);

    return () => clearInterval(refoco);
  }, []);

  const processScan = async (textQr: string) => {
    try {
      console.log("📦 Código capturado:", textQr);

      const isEncrypted = textQr.includes("=");

      let qrCode = textQr;

      if (isEncrypted) {
        qrCode = await desencriptarQRtext(textQr);
      }

      const detalles = ExtraerData(qrCode);

      const traza = detalles.traza;
      const articulo = detalles.codigoArt;

      const resumen: resumenTraza | errorPet = await ConsultarResumenTraza(
        traza,
        articulo,
      );

      if ("error" in resumen) {
        setError(resumen.error);

        setScannedData(null);
        setIsWaiting(true);
        setInputValue("");

        return;
      }

      const dataFinal: resumenTraza = {
        ...resumen,
        fechaProduccion:
          resumen.proceso === "0"
            ? detalles.fechaProd
            : resumen.fechaProduccion,
      };

      setScannedData(dataFinal);

      setInputValue("");
      setIsWaiting(false);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSubmit = () => {
    if (!inputValue.trim()) return;

    processScan(inputValue.trim());
  };

  const handleReset = () => {
    setScannedData(null);
    setIsWaiting(true);
    setInputValue("");
  };

  useEffect(() => {
    if (error === "") return;
    const errorTime = setTimeout(() => {
      setError("");
    }, 1500);

    return () => clearTimeout(errorTime);
  }, [error]);

  return (
    <View
      style={{ paddingBottom: safeArea.bottom, paddingTop: safeArea.top }}
      className="flex-1"
    >
      {isWaiting ? (
        <View className="flex-1 items-center justify-center p-6 bg-slate-100">
          <View className="items-center rounded-[3rem] border-4 border-dashed border-blue-200 bg-white p-12">
            <QrCode size={80} color="#3B82F6" />

            <Text className="mt-6 text-2xl font-black uppercase text-slate-800">
              Esperando QR
            </Text>
          </View>

          <View className="mt-8 flex-row items-center rounded-full bg-emerald-50 px-4 py-2">
            <Animated.View
              style={pulseAnimationStyle}
              className="mr-2 h-2.5 w-2.5 rounded-full bg-emerald-500"
            />

            <Text className="text-xs font-bold uppercase text-emerald-500">
              Listo para escanear
            </Text>
          </View>

          {/* Input oculto */}
          <TextInput
            ref={inputRef}
            value={inputValue}
            onChangeText={setInputValue}
            onSubmitEditing={handleSubmit}
            autoFocus
            blurOnSubmit={false}
            showSoftInputOnFocus={false}
            className="absolute h-[0px] w-[0px] "
          />

          {error.length > 0 && (
            <View className="absolute bottom-5 rounded-xl bg-red-500 px-4 py-2">
              <Text className="font-bold text-white">{error}</Text>
            </View>
          )}
        </View>
      ) : (
        <View className="flex-1 bg-slate-100">
          {/* Header */}
          <View className="items-center bg-slate-900 p-4">
            <Text className="text-sm font-black uppercase tracking-[3px] text-white">
              Información de Caja
            </Text>
          </View>

          {/* Content */}
          <View className="gap-4 p-4">
            {/* Artículo */}
            <View className="rounded-3xl border border-slate-200 bg-white p-6">
              <Text className="mb-1 text-[10px] font-black uppercase tracking-widest text-blue-600">
                {scannedData?.codigoActual}
              </Text>

              <Text className="text-xl font-black uppercase text-slate-900">
                {scannedData?.descripcionActual}
              </Text>
            </View>

            {/* Grid */}
            <View className="flex-row gap-4">
              <View className="flex-1 rounded-3xl border border-slate-200 bg-white p-5">
                <View className="mb-1 flex-row items-center gap-2">
                  <Weight size={16} color="#94A3B8" />

                  <Text className="text-[10px] font-bold uppercase text-slate-400">
                    Peso
                  </Text>
                </View>

                <Text className="text-xl font-black text-slate-800">
                  {scannedData?.pesoActual}
                </Text>
              </View>

              <View className="flex-1 rounded-3xl border border-slate-200 bg-white p-5">
                <View className="mb-1 flex-row items-center gap-2">
                  <Calendar size={16} color="#94A3B8" />

                  <Text className="text-[10px] font-bold uppercase text-slate-400">
                    Proceso
                  </Text>
                </View>

                <Text className="text-lg font-bold text-slate-800">
                  {scannedData?.descProceso}
                </Text>
              </View>
            </View>

            {/* Código Traza */}
            <View className="rounded-3xl border border-slate-200 bg-white p-5">
              <View className="mb-1 flex-row items-center gap-2">
                <Calendar size={16} color="#94A3B8" />

                <Text className="text-[10px] font-bold uppercase text-slate-400">
                  Código Traza
                </Text>
              </View>

              <Text className="text-lg font-bold text-slate-800">
                {scannedData?.codigoTraza}
              </Text>
            </View>

            {/* Fechas */}
            <View className="flex-row gap-2">
              <View className="flex-1 rounded-3xl border border-slate-200 bg-white p-5">
                <View className="mb-1 flex-row items-center gap-2">
                  <Calendar size={16} color="#94A3B8" />

                  <Text className="text-[10px] font-bold uppercase text-slate-400">
                    Fecha Proceso
                  </Text>
                </View>

                <Text className="text-lg font-bold text-slate-800">
                  {scannedData?.fechaProceso}
                </Text>
              </View>

              <View className="flex-1 rounded-3xl bg-blue-600 p-5">
                <View className="mb-1 flex-row items-center gap-2">
                  <Calendar size={16} color="#FFF" />

                  <Text className="text-[10px] font-bold uppercase text-white">
                    Fecha Producción
                  </Text>
                </View>

                <Text className="text-lg font-bold text-white">
                  {scannedData?.fechaProduccion}
                </Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View className="mt-auto p-4">
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={handleReset}
              className="flex-row items-center justify-center gap-3 rounded-2xl bg-slate-900 py-5"
            >
              <RefreshCcw size={24} color="#FFF" />

              <Text className="text-xl font-black text-white">
                ESCANEAR NUEVAMENTE
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

export default QrInterface;
