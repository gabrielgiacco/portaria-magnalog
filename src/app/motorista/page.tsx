import { MotoristaApp } from "@/components/motorista/MotoristaApp";
import { ToastProvider } from "@/components/ui/Toast";

/** Comprovante do motorista: publico (QR no portao), sem login. */
export default function MotoristaPage() {
  return (
    <ToastProvider>
      <MotoristaApp />
    </ToastProvider>
  );
}
