import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Check, ExternalLink } from "lucide-react";

// Lucide deprecated brand logos (Instagram/Facebook), so use inline brand glyphs.
function InstagramGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zm0 1.62c-3.15 0-3.5.01-4.74.07-.9.04-1.38.19-1.71.32-.43.17-.74.37-1.06.69-.32.32-.52.63-.69 1.06-.13.33-.28.81-.32 1.71-.06 1.24-.07 1.59-.07 4.74s.01 3.5.07 4.74c.04.9.19 1.38.32 1.71.17.43.37.74.69 1.06.32.32.63.52 1.06.69.33.13.81.28 1.71.32 1.24.06 1.59.07 4.74.07s3.5-.01 4.74-.07c.9-.04 1.38-.19 1.71-.32.43-.17.74-.37 1.06-.69.32-.32.52-.63.69-1.06.13-.33.28-.81.32-1.71.06-1.24.07-1.59.07-4.74s-.01-3.5-.07-4.74c-.04-.9-.19-1.38-.32-1.71a2.85 2.85 0 0 0-.69-1.06 2.85 2.85 0 0 0-1.06-.69c-.33-.13-.81-.28-1.71-.32-1.24-.06-1.59-.07-4.74-.07zm0 2.76a5.46 5.46 0 1 1 0 10.92 5.46 5.46 0 0 1 0-10.92zm0 9a3.54 3.54 0 1 0 0-7.08 3.54 3.54 0 0 0 0 7.08zm5.68-9.22a1.27 1.27 0 1 1-2.55 0 1.27 1.27 0 0 1 2.55 0z" />
    </svg>
  );
}

function FacebookGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5.02 3.66 9.18 8.44 9.94v-7.03H7.9v-2.91h2.54V9.85c0-2.52 1.49-3.91 3.78-3.91 1.1 0 2.24.2 2.24.2v2.48h-1.26c-1.24 0-1.63.78-1.63 1.57v1.87h2.78l-.44 2.91h-2.34V22c4.78-.76 8.43-4.92 8.43-9.94z" />
    </svg>
  );
}
import { Button } from "@/components/ui/Button";
import { FlowHeader } from "@/components/FlowHeader";
import { Card } from "@/components/ui/Card";
import { followPages, INSTAGRAM_URL, FACEBOOK_URL } from "@/lib/api";
import { cn } from "@/lib/utils";

const TOTAL_STEPS = 4;

export default function FollowPagesPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get("id") ?? "0");

  const [clickedIg, setClickedIg] = useState(false);
  const [clickedFb, setClickedFb] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) navigate("/");
  }, [id, navigate]);

  const bothClicked = clickedIg && clickedFb;

  async function handleConfirm() {
    setSaving(true);
    setError(null);
    try {
      await followPages(id);
      navigate(`/bill?id=${id}`);
    } catch (err) {
      console.error(err);
      setError("Couldn't save your progress. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flow-shell">
      <FlowHeader step={3} total={TOTAL_STEPS} title="Follow us to unlock" />

      <p className="mb-6 text-ink-600">
        Tap each page, then tap{" "}
        <span className="font-bold text-ink-900">Follow</span> on Instagram and
        Facebook. Come back here when you're done.
      </p>

      <div className="space-y-3">
        {/* Instagram */}
        <Card interactive className={cn("p-0", clickedIg && "ring-2 ring-emerald-400")}>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setClickedIg(true)}
            className="flex items-center gap-4 p-4"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#feda75] via-[#d62976] to-[#962fbf] text-white">
              <InstagramGlyph className="h-6 w-6" />
            </span>
            <span className="flex-1">
              <span className="block font-bold text-ink-900">Instagram</span>
              <span className="block text-xs text-ink-400">Open page to follow</span>
            </span>
            {clickedIg ? (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white"
              >
                <Check className="h-4 w-4" />
              </motion.span>
            ) : (
              <ExternalLink className="h-4 w-4 text-ink-300" />
            )}
          </a>
        </Card>

        {/* Facebook */}
        <Card interactive className={cn("p-0", clickedFb && "ring-2 ring-emerald-400")}>
          <a
            href={FACEBOOK_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setClickedFb(true)}
            className="flex items-center gap-4 p-4"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1877F2] text-white">
              <FacebookGlyph className="h-6 w-6" />
            </span>
            <span className="flex-1">
              <span className="block font-bold text-ink-900">Facebook</span>
              <span className="block text-xs text-ink-400">Open page to follow</span>
            </span>
            {clickedFb ? (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 500, damping: 15 }}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-white"
              >
                <Check className="h-4 w-4" />
              </motion.span>
            ) : (
              <ExternalLink className="h-4 w-4 text-ink-300" />
            )}
          </a>
        </Card>
      </div>

      {/* Progress dots */}
      <div className="mt-6 flex items-center justify-center gap-2">
        {[clickedIg, clickedFb].map((on, i) => (
          <span
            key={i}
            className={cn(
              "h-2.5 rounded-full transition-all duration-300",
              on ? "w-8 bg-emerald-500" : "w-2.5 bg-ink-200"
            )}
          />
        ))}
      </div>

      {error && (
        <p className="mt-4 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-medium text-brand-700">
          {error}
        </p>
      )}

      <div className="mt-auto pt-8">
        <Button
          onClick={handleConfirm}
          size="lg"
          loading={saving}
          disabled={!bothClicked}
          className="w-full"
        >
          {bothClicked ? "I've followed both ✅" : "Open both pages to continue"}
        </Button>
        <p className="mt-3 text-center text-xs text-ink-400">
          Tip: the links open in a new tab.
        </p>
      </div>
    </div>
  );
}
