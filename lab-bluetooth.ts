/**
 * Optional Web Bluetooth Heart Rate (Chrome/Edge/Android).
 * iOS Safari: not supported — UI must fallback to paced breathing only.
 * MCP strategy: later expose the same BPM stream as a tool for n8n/agents.
 */

export type HrHandlers = {
  onBpm: (bpm: number) => void;
  onStatus: (msg: string) => void;
  onError: (msg: string) => void;
};

function parseHeartRate(dataView: DataView): number {
  const flags = dataView.getUint8(0);
  const hr16 = flags & 0x1;
  return hr16 ? dataView.getUint16(1, true) : dataView.getUint8(1);
}

export function bluetoothSupported(): boolean {
  return typeof navigator !== "undefined" && "bluetooth" in navigator;
}

export async function connectHeartRate(handlers: HrHandlers): Promise<() => void> {
  if (!bluetoothSupported()) {
    handlers.onError("Web Bluetooth недоступен (нужен Chrome/Edge/Android + HTTPS)");
    return () => undefined;
  }

  try {
    handlers.onStatus("Выберите HR-устройство…");
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nav = navigator as any;
    const device = await nav.bluetooth.requestDevice({
      filters: [{ services: ["heart_rate"] }],
      optionalServices: ["battery_service"],
    });
    device.addEventListener("gattserverdisconnected", () => handlers.onStatus("Отключено"));

    const server = await device.gatt.connect();
    const service = await server.getPrimaryService("heart_rate");
    const char = await service.getCharacteristic("heart_rate_measurement");

    const onChange = (event: Event) => {
      const target = event.target as unknown as { value?: DataView };
      if (!target.value) return;
      handlers.onBpm(parseHeartRate(target.value));
    };

    await char.startNotifications();
    char.addEventListener("characteristicvaluechanged", onChange);
    handlers.onStatus(`Подключено: ${device.name || "HR"}`);

    return () => {
      try {
        char.stopNotifications();
        char.removeEventListener("characteristicvaluechanged", onChange);
        device.gatt?.disconnect();
      } catch {
        /* ignore */
      }
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Не удалось подключить";
    handlers.onError(msg);
    return () => undefined;
  }
}
