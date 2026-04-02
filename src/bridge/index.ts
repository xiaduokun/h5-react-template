type BridgeRequest = {
  id: string;
  type: "bridge:request";
  method: string;
  params?: unknown;
};

type BridgeResponse = {
  id: string;
  type: "bridge:response";
  ok: boolean;
  data?: unknown;
  error?: string;
};

type Pending = {
  resolve: (v: unknown) => void;
  reject: (e: Error) => void;
};

const pendingMap = new Map<string, Pending>();

type NativeBridgeWindow = Window & {
  ReactNativeWebView?: {
    postMessage?: (message: string) => void;
  };
  webkit?: {
    messageHandlers?: {
      native?: {
        postMessage?: (payload: unknown) => void;
      };
    };
  };
  Android?: {
    postMessage?: (message: string) => void;
  };
};

function genId() {
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function tryParse(data: unknown) {
  if (typeof data !== "string") return null;
  try {
    return JSON.parse(data) as unknown;
  } catch {
    return null;
  }
}

function handleIncoming(raw: unknown) {
  const msg = typeof raw === "string" ? (tryParse(raw) ?? raw) : raw;
  if (!msg || typeof msg !== "object") return;
  const res = msg as Partial<BridgeResponse>;
  if (res.type !== "bridge:response" || typeof res.id !== "string") return;

  const pending = pendingMap.get(res.id);
  if (!pending) return;
  pendingMap.delete(res.id);

  if (res.ok) pending.resolve(res.data);
  else pending.reject(new Error(res.error ?? "Bridge call failed"));
}

let inited = false;
function initListener() {
  if (inited) return;
  inited = true;

  window.addEventListener("message", (e) => handleIncoming((e as MessageEvent).data));
  document.addEventListener("message" as never, (e) => handleIncoming((e as MessageEvent).data));
}

function postToNative(payload: BridgeRequest) {
  const text = JSON.stringify(payload);
  const w = window as NativeBridgeWindow;
  const rn = w.ReactNativeWebView;
  if (rn?.postMessage) {
    rn.postMessage(text);
    return;
  }
  const ios = w.webkit?.messageHandlers?.native;
  if (ios?.postMessage) {
    ios.postMessage(payload);
    return;
  }
  const android = w.Android;
  if (android?.postMessage) {
    android.postMessage(text);
    return;
  }
  throw new Error("Native bridge not available");
}

export async function callNative<T = unknown>(method: string, params?: unknown, timeoutMs = 8000): Promise<T> {
  initListener();

  const id = genId();
  const payload: BridgeRequest = { id, type: "bridge:request", method, params };

  return await new Promise<T>((resolve, reject) => {
    const timer = window.setTimeout(() => {
      pendingMap.delete(id);
      reject(new Error("Bridge call timeout"));
    }, timeoutMs);

    pendingMap.set(id, {
      resolve: (v) => {
        window.clearTimeout(timer);
        resolve(v as T);
      },
      reject: (e) => {
        window.clearTimeout(timer);
        reject(e);
      }
    });

    try {
      postToNative(payload);
    } catch (e) {
      window.clearTimeout(timer);
      pendingMap.delete(id);
      reject(e instanceof Error ? e : new Error("Bridge call failed"));
    }
  });
}
