import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, FileText } from "lucide-react";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { getRewardSettings } from "@/lib/api";

export default function TermsPage() {
  const navigate = useNavigate();
  const [firstCyclePercent, setFirstCyclePercent] = useState(10);
  const [loyaltyRewardPercent, setLoyaltyRewardPercent] = useState(10);
  const [loyaltyStampsRequired, setLoyaltyStampsRequired] = useState(5);

  useEffect(() => {
    getRewardSettings()
      .then((settings) => {
        setFirstCyclePercent(settings.first_cycle_discount_percent);
        setLoyaltyRewardPercent(settings.loyalty_reward_percent);
        setLoyaltyStampsRequired(settings.loyalty_stamps_required);
      })
      .catch(() => {});
  }, []);

  return (
    <div className="flow-shell">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 flex items-center gap-1.5 text-sm font-medium text-ink-500 transition-colors hover:text-ink-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="flex flex-1 flex-col"
      >
        <motion.div variants={fadeUp} className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50">
            <FileText className="h-5 w-5 text-brand-600" />
          </div>
          <h1 className="font-display text-2xl tracking-wide text-ink-900">
            Terms & Conditions
          </h1>
        </motion.div>

        <motion.div variants={fadeUp} className="space-y-5 text-sm leading-relaxed text-ink-600">
          <p className="text-xs text-ink-400">Effective Date: June 20, 2026</p>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">1. Acceptance of Terms</h2>
            <p>
              By accessing or using the EatersStop loyalty program, you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our services.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">2. Eligibility</h2>
            <p>
              The EatersStop loyalty program is available to individuals who are 18 years of age or older. By registering, you confirm that you meet this eligibility requirement.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">3. Program Overview</h2>
            <p>
              The EatersStop loyalty program offers customers a {firstCyclePercent}% discount on their next visit after completing the following steps:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-ink-500">
              <li>Register with a valid phone number</li>
              <li>Verify your identity via OTP</li>
              <li>Follow our official Instagram and Facebook pages</li>
              <li>Submit a valid bill number from your visit</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">4. Discount Terms</h2>
            <ul className="list-inside list-disc space-y-1 text-ink-500">
              <li>Each customer is eligible for one discount per registration</li>
              <li>The discount is applicable on your next visit after registration</li>
              <li>
                After the first reward is used, every {loyaltyStampsRequired} valid dine-in visits unlock a {loyaltyRewardPercent}% loyalty reward
              </li>
              <li>The discount cannot be combined with other offers or promotions</li>
              <li>The discount is non-transferable and has no cash value</li>
              <li>EatersStop reserves the right to modify or cancel the discount at any time</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">5. User Responsibilities</h2>
            <p>By using our services, you agree to:</p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-ink-500">
              <li>Provide accurate and truthful information during registration</li>
              <li>Maintain the confidentiality of your account</li>
              <li>Not share, sell, or transfer your loyalty account to others</li>
              <li>Not attempt to exploit or manipulate the loyalty program</li>
              <li>Follow our official social media pages as required</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">6. Referral Program</h2>
            <p>
              If you refer a friend, both you and the referred person may be eligible for additional rewards. Referral rewards are subject to availability and may be modified at EatersStop's discretion.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">7. Limitation of Liability</h2>
            <p>
              EatersStop shall not be held liable for any indirect, incidental, special, or consequential damages arising from your use of the loyalty program. Our total liability shall not exceed the value of the discount provided.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">8. Termination</h2>
            <p>
              EatersStop reserves the right to suspend or terminate your loyalty account at any time, without prior notice, for any reason including but not limited to violation of these terms, fraudulent activity, or abuse of the program.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">9. Modifications</h2>
            <p>
              EatersStop reserves the right to modify these Terms and Conditions at any time. Changes will be effective immediately upon posting. Continued use of the loyalty program after changes constitutes acceptance of the modified terms.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">10. Governing Law</h2>
            <p>
              These Terms and Conditions shall be governed by and construed in accordance with the laws of India. Any disputes shall be subject to the exclusive jurisdiction of the courts in India.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">11. Contact</h2>
            <p>
              For questions regarding these Terms and Conditions, please contact us through our restaurant or via our official social media channels.
            </p>
          </section>
        </motion.div>
      </motion.div>
    </div>
  );
}
