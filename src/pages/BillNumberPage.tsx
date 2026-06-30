import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { ReceiptText } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { FlowHeader } from "@/components/FlowHeader";
import { getCustomerStatus, getRewardSettings, submitBill, type CustomerStatus } from "@/lib/api";

const TOTAL_STEPS = 4;

export default function BillNumberPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = Number(params.get("id") ?? "0");

  const [bill, setBill] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [customerStatus, setCustomerStatus] = useState<CustomerStatus | null>(null);
  const [firstCyclePercent, setFirstCyclePercent] = useState(10);
  const [loyaltyStampsRequired, setLoyaltyStampsRequired] = useState(5);

  useEffect(() => {
    if (!id) navigate("/");
  }, [id, navigate]);

  useEffect(() => {
    if (!id) return;
    getCustomerStatus(id)
      .then((customer) => setCustomerStatus(customer.status))
      .catch(() => {});

    getRewardSettings()
      .then((settings) => {
        setFirstCyclePercent(settings.first_cycle_discount_percent);
        setLoyaltyStampsRequired(settings.loyalty_stamps_required);
      })
      .catch(() => {});
  }, [id]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const trimmed = bill.trim();
    if (trimmed.length < 1) {
      setError("Enter your current bill number (it's printed on your receipt).");
      return;
    }

    setLoading(true);
    try {
      const result = await submitBill(id, trimmed, billAmount.trim());
      if (customerStatus === "used") {
        navigate(
          result.reward_unlocked
            ? `/success?id=${id}&mode=loyalty`
            : `/customer?id=${id}`
        );
      } else {
        navigate(`/success?id=${id}`);
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Couldn't save your bill number. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const isLoyaltyBill = customerStatus === "used";

  return (
    <div className="flow-shell">
      <FlowHeader step={4} total={TOTAL_STEPS} title={isLoyaltyBill ? "Add a loyalty stamp" : "One last step"} />

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mb-6 flex items-start gap-3 rounded-3xl bg-white p-4 shadow-card"
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gold-100 text-gold-700">
          <ReceiptText className="h-5 w-5" />
        </span>
        <p className="text-sm text-ink-600">
          {isLoyaltyBill ? (
            <>
              Enter the <span className="font-bold text-ink-900">bill number</span> from this
              dine-in visit to add <span className="font-bold text-ink-900">1 loyalty stamp</span>.
              Every valid bill counts, and <span className="font-bold text-ink-900">{loyaltyStampsRequired} stamps unlock 1 reward</span>.
            </>
          ) : (
            <>
              Enter the <span className="font-bold text-ink-900">bill number</span> from today's
              visit (it's on your receipt). This confirms your visit and unlocks your
              {firstCyclePercent}% off for next time.
            </>
          )}
        </p>
      </motion.div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col">
        <Input
          label={isLoyaltyBill ? "Dine-in bill number" : "Today's bill number"}
          name="bill"
          type="text"
          autoCapitalize="characters"
          placeholder="e.g. ES-1042"
          value={bill}
          onChange={(e) => setBill(e.target.value)}
          autoFocus
        />

        <div className="mt-4">
          <Input
            label="Bill amount (Optional)"
            name="bill_amount"
            type="number"
            inputMode="decimal"
            placeholder="e.g. 1500.50"
            value={billAmount}
            onChange={(e) => setBillAmount(e.target.value)}
          />
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 rounded-xl border border-brand-200 bg-brand-50 px-4 py-2.5 text-sm font-medium text-brand-700"
          >
            {error}
          </motion.p>
        )}

        <div className="mt-auto pt-8">
          <Button type="submit" size="lg" loading={loading} variant="gold" className="w-full">
            {isLoyaltyBill ? "Add my stamp" : "Unlock my offer"}
          </Button>
        </div>
      </form>
    </div>
  );
}
