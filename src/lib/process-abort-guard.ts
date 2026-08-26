// TanStack Start can surface a client disconnect as a process-level Node error
// after it has left the request middleware stack. Ignore only that known,
// harmless transport failure so one cancelled preview request cannot terminate
// the development server. All unrelated exceptions retain their normal fatal
// behavior.

type ProcessErrorEvents = {
  on?: (event: "uncaughtException" | "unhandledRejection", listener: (error: unknown) => void) => void;
};

type ErrorWithCode = Error & { code?: unknown };

const guardedProcess = (globalThis as typeof globalThis & { process?: ProcessErrorEvents }).process;
const disconnectCodes = new Set(["ECONNRESET", "ERR_STREAM_PREMATURE_CLOSE", "EPIPE"]);

export function isClientDisconnect(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  const message = error.message.trim().toLowerCase();
  const code = (error as ErrorWithCode).code;
  return (
    error.name === "AbortError" ||
    message === "aborted" ||
    message === "socket hang up" ||
    (typeof code === "string" && disconnectCodes.has(code))
  );
}

function handleProcessError(error: unknown): void {
  if (isClientDisconnect(error)) return;
  throw error;
}

guardedProcess?.on?.("uncaughtException", handleProcessError);
guardedProcess?.on?.("unhandledRejection", handleProcessError);