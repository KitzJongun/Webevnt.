import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronDown } from "lucide-react";

const FAQS = [
  {
    question: "How to Buy Tickets on Texora",
    answer:
      "Open the Explore page, choose the event you want, then select the ticket type and quantity. Fill in your name, email, and phone number, continue to payment, and your e-ticket with a QR code will be issued automatically after the payment is confirmed.",
  },
  {
    question: "Confirmation Email Information",
    answer:
      "A confirmation email is sent to the address you used at checkout as soon as your payment is verified. If it has not arrived within a few minutes, check your spam or promotions folder, make sure the email address is correct, or open Cek Tiket to retrieve your ticket using your ticket code and email.",
  },
  {
    question: "Cancellation and Refund Policy",
    answer:
      "Cancellations and refunds follow the policy of each event organizer. To request a refund, contact our team through the Hubungi Kami page and include your ticket code. Approved refunds are processed within 7–14 working days, and service fees may be non-refundable.",
  },
  {
    question: "Payment Deadline",
    answer:
      "Complete your payment before the deadline shown on the checkout page. The time limit varies by event and payment method. Orders that are not paid before the deadline are automatically cancelled, and the reserved ticket quota is released back to the event.",
  },
  {
    question: "E-Ticket Exchange",
    answer:
      "Show the QR code from your confirmation email or ticket page at the entrance. Staff will scan it once for check-in. Each QR code is valid for one entry only, so do not share it with anyone else and keep your screen brightness high when scanning.",
  },
  {
    question: "Available Payment Methods",
    intro: "Texora supports the following payment options:",
    bullets: [
      {
        label: "Bank Transfer",
        detail: "BNI, BRI, Mandiri, BCA, and other supported banks via virtual account.",
      },
      {
        label: "E-Wallet",
        detail: "DANA, OVO, GoPay, ShopeePay, and other popular e-wallets.",
      },
      {
        label: "QRIS",
        detail: "Scan with any QRIS-enabled mobile banking or e-wallet application.",
      },
    ],
  },
];

export default function FaqPage() {
  const [openIndex, setOpenIndex] = useState(FAQS.length - 1);

  const toggle = (index) => {
    setOpenIndex((current) => (current === index ? -1 : index));
  };

  return (
    <div className="relative bg-paper">
      {/* Pola grid tipis */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(15, 23, 42, 0.055) 1px, transparent 1px), linear-gradient(to bottom, rgba(15, 23, 42, 0.055) 1px, transparent 1px)",
          backgroundSize: "34px 34px",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-white via-white/80 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-white via-white/80 to-transparent" />

      <section className="relative mx-auto max-w-4xl px-4 py-16 sm:py-20">
        <header className="text-center">
          <span className="inline-flex items-center gap-2  border border-orange-200 bg-orange-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-orange-700">
            <i className="fa-solid fa-circle-question text-[10px]" />
            Texora Help Center
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-black sm:text-4xl lg:text-5xl">
            Frequently Asked Questions
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-ink/60 sm:text-base">
            Everything you need to know about buying, using, and managing your Texora tickets.
          </p>
        </header>

        <div className="mt-10 space-y-3">
          {FAQS.map((item, index) => {
            const isOpen = openIndex === index;
            const panelId = `faq-panel-${index}`;
            const buttonId = `faq-button-${index}`;

            return (
              <div
                key={item.question}
                className={`overflow-hidden  border bg-paper transition ${
                  isOpen
                    ? "border-orange-200  shadow-orange-900/5"
                    : "border-ink/20 shadow-sm hover:border-ink/30"
                }`}
              >
                <h2>
                  <button
                    type="button"
                    id={buttonId}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggle(index)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition hover:bg-orange-50/40 sm:px-6 sm:py-5"
                  >
                    <span className="text-[15px] font-bold text-ink sm:text-base">
                      {item.question}
                    </span>
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center  transition ${
                        isOpen ? "bg-ink text-paper" : "bg-cream text-ink/60"
                      }`}
                    >
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </h2>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  className={`grid transition-all duration-300 ease-in-out ${
                    isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="px-5 pb-5 text-sm leading-relaxed text-ink/60 sm:px-6 sm:pb-6">
                      {item.intro && <p>{item.intro}</p>}
                      {item.answer && <p>{item.answer}</p>}

                      {item.bullets && (
                        <ul className="mt-3 space-y-2.5">
                          {item.bullets.map((bullet) => (
                            <li key={bullet.label} className="flex items-start gap-2.5">
                              <span className="mt-2 h-1.5 w-1.5 shrink-0  bg-ink" />
                              <span>
                                <strong className="font-bold text-ink">{bullet.label}:</strong>{" "}
                                {bullet.detail}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10  border border-ink/20 bg-paper /95 p-6 text-center shadow-sm  sm:flex sm:items-center sm:justify-between sm:text-left">
          <div>
            <h2 className="text-base font-bold text-ink">Still need help?</h2>
            <p className="mt-1 text-sm text-ink/60">
              Our team is ready to help with tickets, payments, or event partnerships.
            </p>
          </div>
          <Link
            to="/hubungi"
            className="mt-4 inline-flex items-center gap-2  bg-ink px-5 py-2.5 text-sm font-bold text-paper transition hover:bg-ink/90 sm:mt-0"
          >
            Hubungi Kami
            <i className="fa-solid fa-arrow-right text-xs" />
          </Link>
        </div>
      </section>
    </div>
  );
}
