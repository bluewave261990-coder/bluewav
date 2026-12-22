import { PageHeader } from '@/components/ui/PageHeader';
import { EnquiryForm } from '@/components/forms/EnquiryForm';
import { Mail, MapPin, Phone } from 'lucide-react';

export default function ContactPage() {
  return (
    <>
      <PageHeader
        eyebrow="Get in Touch"
        title="Contact Us"
        description="Questions about academy courses, recording studio bookings, or music production projects? Send us a message directly into our CRM inbox."
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div className="space-y-4">
          {[
            { icon: MapPin, label: 'Studio Address', value: 'Configured via Admin Settings' },
            { icon: Phone, label: 'Phone / WhatsApp', value: 'Configured via Admin Settings' },
            { icon: Mail, label: 'Email', value: 'bluewave261990@gmail.com' },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="bw-card rounded-2xl p-5 flex items-start gap-3.5">
              <Icon className="mt-0.5 h-5 w-5 text-bw-cyan" />
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-bw-muted">{label}</p>
                <p className="mt-1 text-sm text-white">{value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bw-card rounded-3xl p-6 sm:p-10 lg:col-span-2">
          <EnquiryForm defaultType="general" source="contact-page" />
        </div>
      </section>
    </>
  );
}
