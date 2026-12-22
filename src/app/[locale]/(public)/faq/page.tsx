import { PageHeader } from '@/components/ui/PageHeader';

const FAQS = [
  {
    q: 'Are admissions automatically approved after submitting the online form?',
    a: 'No. Every admission application goes through human review, counselling/demo (where applicable), verification, fee confirmation, and Student ID generation before account activation.',
  },
  {
    q: 'Do you offer Online, Offline, and Hybrid music classes?',
    a: 'Yes, configurable per course. Check individual course pages for available learning modes and batch options.',
  },
  {
    q: 'Is Aadhaar mandatory for student admission?',
    a: 'No. Aadhaar is not required by default. Optional identity documents are only requested when genuinely necessary.',
  },
  {
    q: 'How are minor students (under 18) protected?',
    a: 'Parent/guardian details and verifiable guardian consent are mandatory for students under 18. Optional photo/video publication consent is requested separately.',
  },
  {
    q: 'Can I book recording studio hours online?',
    a: 'Yes. Submit a booking request specifying your service, date, and duration. Confirmed bookings require verified room availability and applicable advance conditions.',
  },
  {
    q: 'What payment methods and currency are supported?',
    a: 'All billing is in Indian Rupees (INR). Cash, UPI, Card, Bank Transfer, Cheque, and online gateway (Razorpay, once activated) are supported.',
  },
];

export default function FaqPage() {
  return (
    <>
      <PageHeader
        eyebrow="Support"
        title="Frequently Asked Questions"
        description="Answers covering admissions, classes, studio bookings, privacy, and fees."
      />
      <section className="mx-auto max-w-4xl space-y-4 px-4 py-16 sm:px-6 lg:px-8">
        {FAQS.map((item) => (
          <details key={item.q} className="bw-card group rounded-2xl p-6">
            <summary className="cursor-pointer list-none font-display text-base font-bold text-white flex items-center justify-between gap-4">
              <span>{item.q}</span>
              <span className="text-bw-cyan text-lg group-open:rotate-45 transition">+</span>
            </summary>
            <p className="mt-3 text-sm leading-relaxed text-bw-muted">{item.a}</p>
          </details>
        ))}
      </section>
    </>
  );
}
