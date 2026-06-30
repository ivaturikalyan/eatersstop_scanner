import { QRCodeCanvas } from "qrcode.react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Printer, ScanLine } from "lucide-react";
import { Logo } from "@/components/Logo";

export default function QrPage() {
  const navigate = useNavigate();
  const targetUrl = `${window.location.origin}/scan`;

  return (
    <div className="min-h-[100dvh] bg-cream-radial">
      <div className="mx-auto max-w-lg px-6 py-8">
        <div className="mb-6 flex items-center justify-between">
          <Logo />
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-1 text-sm font-semibold text-ink-500 hover:text-ink-900"
          >
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
          className="overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-card"
        >
          <div className="bg-brand-gradient px-6 py-5 text-white">
            <div className="flex items-center gap-2">
              <ScanLine className="h-5 w-5" />
              <h1 className="font-display text-xl tracking-wide">Scan to Save</h1>
            </div>
            <p className="mt-1 text-sm text-white/90">
              Point your camera here to start the loyalty offer.
            </p>
          </div>

          <div className="flex flex-col items-center px-6 py-8">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 220, damping: 18 }}
              className="rounded-3xl bg-white p-4 shadow-brand"
            >
              <QRCodeCanvas
                value={targetUrl}
                size={248}
                bgColor="#ffffff"
                fgColor="#141416"
                level="M"
              />
            </motion.div>
            <p className="mt-4 break-all text-center text-xs text-ink-400">
              {targetUrl}
            </p>
          </div>

          <div className="border-t border-ink-100 p-5">
            <button
              onClick={() => window.print()}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-ink-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-ink-800 active:scale-[0.98]"
            >
              <Printer className="h-4 w-4" /> Print QR
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
