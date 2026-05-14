'use client'

import { EncryptedEmail } from "@/components/ui/EncryptedEmail";

const TermsAndConditionsPage = () => {
  return (
    <div className="max-w-[1440px] mx-auto px-6 sm:px-9 lg:px-20 py-12 sm:py-20">
      <div className="max-w-[800px]">
        <h1 className="text-[36px] sm:text-[48px] leading-tight tobia-normal text-[#252525] mb-8">
          Terms & Conditions
        </h1>

        <div className="space-y-8 text-[18px] leading-relaxed text-[#252525CC] font-light">
          <section>
            <p>
              Welcome to Baskit. By accessing or using our website (thebaskit.shop) and purchasing our products, you agree to be bound by the following terms and conditions. Please read them carefully.
            </p>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              1. Orders and Acceptance
            </h2>
            <p className="mb-4">
              All orders placed through our website are subject to availability and acceptance by Baskit. 
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>We reserve the right to refuse or cancel any order at any time for reasons including but not limited to product availability, errors in product description or pricing, or issues identified by our fraud detection department.</li>
              <li>Once an order is placed, you will receive an order confirmation email/SMS. This confirmation does not signify our acceptance of your order, but rather a recognition that we have received it.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              2. Products and Substitution Policy
            </h2>
            <p className="mb-4">
              Baskit specializes in handcrafted gift baskets and floral bouquets. Due to the nature of our products:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Natural Variations:</strong> Flowers and fresh items are seasonal and subject to natural variations in color, size, and availability.</li>
              <li><strong>Substitution:</strong> If a specific flower, container, or item is unavailable, we reserve the right to substitute it with an item of equal or greater value that maintains the style and theme of the original choice.</li>
              <li><strong>Customization:</strong> Items built through our "Build your Baskit" feature are assembled exactly as requested; however, layout may vary to ensure structural integrity during transit.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              3. Pricing and Payment
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Currency:</strong> All prices are in Pakistani Rupees (PKR) and are inclusive of applicable taxes unless stated otherwise.</li>
              <li><strong>Changes:</strong> We reserve the right to change prices at any time without prior notice.</li>
              <li><strong>Payment Methods:</strong> We accept major Credit/Debit cards, Bank Transfers, and Cash on Delivery (COD). For COD, payment must be made in full before the rider hands over the package.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              4. Shipping and Delivery Policy
            </h2>
            <p className="mb-4">
              We strive to deliver your gifts in pristine condition within the requested timeframe.
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Delivery Accuracy:</strong> You are responsible for providing an accurate delivery address and a reachable contact number for the recipient.</li>
              <li><strong>Specific Time Slots:</strong> While we aim for precision, delivery times are estimates. We are not liable for minor delays due to traffic, weather, or security protocols.</li>
              <li><strong>Recipient Absence:</strong> If the recipient is unavailable, the rider will attempt to contact the sender. If unreachable, the order may be left with a neighbor/security guard or returned to our base. Re-delivery attempts may incur additional charges.</li>
              <li><strong>Redirects:</strong> Address changes requested after the rider has departed will be subject to a redirection fee.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              5. Cancellation and Refund Policy
            </h2>
            <ul className="list-disc pl-6 space-y-2">
              <li><strong>Cancellations:</strong> Orders for bouquets or customized baskets can only be cancelled at least 24 hours before the scheduled delivery. Once preparation has started, cancellations are not permitted.</li>
              <li><strong>Perishables:</strong> Fresh flowers, cakes, and food items are non-returnable. If there is a quality issue, it must be reported within 2 hours of delivery with photographic evidence.</li>
              <li><strong>Refunds:</strong> Approved refunds will be processed via the original payment method within 7-10 working days. Store credit may be offered as an alternative.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              6. Limitation of Liability
            </h2>
            <p>
              Baskit’s total liability for any claim shall not exceed the amount paid for the product in question. We are not responsible for any indirect, incidental, or consequential damages resulting from the use of our products or website.
            </p>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              7. Governing Law
            </h2>
            <p>
              These Terms & Conditions are governed by and construed in accordance with the laws of the Islamic Republic of Pakistan. Any disputes shall be subject to the exclusive jurisdiction of the courts in Lahore.
            </p>
          </section>

          <section>
            <h2 className="text-[24px] tobia-normal text-[#252525] mb-4 uppercase tracking-wide">
              8. Intellectual Property
            </h2>
            <p>
              All content, including designs, photography, and text on thebaskit.shop, is the intellectual property of Baskit. Unauthorized reproduction is strictly prohibited.
            </p>
          </section>

          <section className="pt-8 border-t border-[#25252514]">
            <p className="text-[14px]">
              Last Updated: May 8, 2026
            </p>
            <p className="text-[14px] mt-2">
              For any clarifications, please reach out to us at <EncryptedEmail text="info@thebaskit.shop" /> or via WhatsApp at +92 3007336679.
            </p>
          </section>
        </div>
      </div>
    </div>
  )
}

export default TermsAndConditionsPage
