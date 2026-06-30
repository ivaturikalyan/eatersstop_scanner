import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Shield } from "lucide-react";
import { fadeUp, staggerContainer } from "@/lib/motion";

export default function PrivacyPolicyPage() {
  const navigate = useNavigate();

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
            <Shield className="h-5 w-5 text-brand-600" />
          </div>
          <h1 className="font-display text-2xl tracking-wide text-ink-900">
            Privacy Policy
          </h1>
        </motion.div>

        <motion.div variants={fadeUp} className="space-y-5 text-sm leading-relaxed text-ink-600">
          <p className="text-xs text-ink-400">Effective Date: June 20, 2026</p>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">1. Information We Collect</h2>
            <p>
              When you use the EatersStop loyalty program, we collect the following personal information that you voluntarily provide:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-ink-500">
              <li>Phone number — used for one-time OTP verification</li>
              <li>Instagram handle — used to verify social media follow</li>
              <li>Date of birth or anniversary — used to send you special offers</li>
              <li>Referral name — used to track referral rewards</li>
              <li>Bill number — used to validate your visit and apply discounts</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">2. How We Use Your Information</h2>
            <p>We use your information solely for the following purposes:</p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-ink-500">
              <li>To verify your identity via OTP during registration</li>
              <li>To confirm you follow our social media pages</li>
              <li>To provide discounts and promotional offers</li>
              <li>To send birthday or anniversary special offers</li>
              <li>To process referral rewards</li>
              <li>To improve our loyalty program and services</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">3. Data Storage & Security</h2>
            <p>
              Your data is stored on secure servers protected by industry-standard encryption. We implement appropriate technical and organizational measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">4. Data Sharing</h2>
            <p>
              We do not sell, trade, or rent your personal information to third parties. We may share your information only in the following circumstances:
            </p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-ink-500">
              <li>With your explicit consent</li>
              <li>To comply with legal obligations</li>
              <li>To protect our rights and safety</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">5. Data Retention</h2>
            <p>
              We retain your personal information for as long as your account is active or as needed to provide you services. You may request deletion of your data at any time by contacting us.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">6. Your Rights</h2>
            <p>You have the right to:</p>
            <ul className="mt-2 list-inside list-disc space-y-1 text-ink-500">
              <li>Access the personal information we hold about you</li>
              <li>Request correction of inaccurate data</li>
              <li>Request deletion of your personal data</li>
              <li>Opt out of marketing communications</li>
            </ul>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">7. Cookies & Tracking</h2>
            <p>
              Our web application may use cookies and similar tracking technologies to enhance your experience and collect usage data. You can control cookie settings through your browser preferences.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">8. Changes to This Policy</h2>
            <p>
              We may update this Privacy Policy from time to time. We will notify you of any significant changes by posting the new policy on this page with an updated effective date.
            </p>
          </section>

          <section>
            <h2 className="mb-2 font-semibold text-ink-800">9. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy or wish to exercise your data rights, please contact us through our restaurant or via our official social media channels.
            </p>
          </section>
        </motion.div>
      </motion.div>
    </div>
  );
}
