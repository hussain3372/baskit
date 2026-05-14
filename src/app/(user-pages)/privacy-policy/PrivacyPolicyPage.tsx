'use client'

import { EncryptedEmail } from "@/components/ui/EncryptedEmail";

const PrivacyPolicyPage = () => {
  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-9 lg:px-20 py-12 sm:py-20">
      <div className="max-w-[800px]">
        <h1 className="text-[36px] sm:text-[48px] leading-tight tobia-normal text-[#252525] mb-8">
          Privacy Policy
        </h1>

        <div className="space-y-8 text-[18px] leading-relaxed text-[#252525CC] font-light">
          <section>
            <p>
              At Baskit, we value your privacy and are committed to protecting your personal data. This Privacy Policy explains how we collect, use, and safeguard your information when you visit our website (thebaskit.shop) or use our services.
            </p>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              1. Information We Collect
            </h2>
            <p className="mb-4 font-normal">
              A. Personal Information You Provide:
            </p>
            <ul className="list-disc pl-6 space-y-2 mb-4">
              <li><strong>Contact Details:</strong> Name, email address, phone number, and physical addresses (billing and shipping).</li>
              <li><strong>Account Credentials:</strong> Usernames and encrypted passwords for registered accounts.</li>
              <li><strong>Transaction Data:</strong> Details about payments to and from you and other details of products you have purchased from us.</li>
              <li><strong>Communication:</strong> Records of your correspondence with our customer support teams.</li>
            </ul>
            <p className="mb-4 font-normal">
              B. Automatically Collected Information:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Technical Data:</strong> IP address, browser type and version, time zone setting, browser plug-in types and versions, operating system, and platform.</li>
              <li><strong>Usage Data:</strong> Information about how you use our website, products, and services.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              2. How We Use Your Information
            </h2>
            <p className="mb-4">
              We process your personal information for the following purposes:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Order Fulfillment:</strong> To manage payments, fees, and charges and deliver your gift baskets and bouquets.</li>
              <li><strong>Account Management:</strong> To register you as a new customer and manage your profile.</li>
              <li><strong>Customer Support:</strong> To notify you about changes to our terms or privacy policy and provide assistance.</li>
              <li><strong>Marketing:</strong> To provide you with information about other goods and services we offer that are similar to those that you have already purchased or enquired about (subject to your consent).</li>
              <li><strong>Site Improvement:</strong> To use data analytics to improve our website, customer relationships, and experiences.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              3. Legal Basis for Processing
            </h2>
            <p>
              We only process your information when we have a legal basis to do so, including to fulfill our contract with you (e.g., delivering an order), to comply with legal obligations, where you have provided consent, or where it is necessary for our legitimate business interests.
            </p>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              4. Data Sharing and Third Parties
            </h2>
            <p className="mb-4">
              We do not sell your personal data. We share your information only with selected third parties as follows:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Logistics Partners:</strong> Delivery riders and courier services (name, phone, and address only).</li>
              <li><strong>Payment Processors:</strong> Secure third-party platforms to process payments (we do not store full credit card details on our servers).</li>
              <li><strong>Analytics Providers:</strong> Services like Google Analytics to help us understand site usage.</li>
              <li><strong>Legal Requirements:</strong> If required by law or to protect the rights, property, or safety of Baskit, our customers, or others.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              5. Data Security and Retention
            </h2>
            <p className="mb-4">
              We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used, or accessed in an unauthorized way. We limit access to your personal data to those employees and third parties who have a business need to know.
            </p>
            <p>
              We will only retain your personal data for as long as necessary to fulfill the purposes we collected it for, including for the purposes of satisfying any legal, accounting, or reporting requirements.
            </p>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              6. Cookies and Tracking
            </h2>
            <p>
              Our website uses cookies to distinguish you from other users of our website. This helps us to provide you with a good experience when you browse our website and also allows us to improve our site. You can set your browser to refuse all or some browser cookies, but note that some parts of this website may become inaccessible or not function properly.
            </p>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              7. Your Rights
            </h2>
            <p className="mb-4">
              Under certain circumstances, you have rights under data protection laws in relation to your personal data, including the right to:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Request access to your personal data.</li>
              <li>Request correction of your personal data.</li>
              <li>Request erasure of your personal data.</li>
              <li>Object to processing of your personal data.</li>
              <li>Request restriction of processing your personal data.</li>
              <li>Request transfer of your personal data.</li>
              <li>Right to withdraw consent.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              8. Contact Us
            </h2>
            <p>
              If you have any questions about this privacy policy or our privacy practices, please contact us at <EncryptedEmail text="info@thebaskit.shop" />.
            </p>
          </section>

          <section className="pt-8 border-t border-[#25252514]">
            <p className="text-[14px]">
              Last Updated: May 8, 2026
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}

export default PrivacyPolicyPage
