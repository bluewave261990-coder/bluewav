import { describe, expect, it } from 'vitest';
import { enquirySchema } from '@/lib/validation/contact';
import { ACADEMY_COURSES, PRODUCTION_SERVICES, RECORDING_SERVICES, ADMIN_SIDEBAR_GROUPS } from '@/lib/cms/catalog';

describe('Enquiry validation & catalog completeness', () => {
  it('accepts a valid enquiry with consent', () => {
    const result = enquirySchema.safeParse({
      enquiry_type: 'demo_class',
      full_name: 'Riya Sharma',
      phone: '+91 9876543210',
      email: 'riya@example.com',
      interested_in: 'Acoustic Guitar',
      consent_given: true,
      source: 'website',
    });
    expect(result.success).toBe(true);
  });

  it('rejects enquiry without consent or invalid honeypot', () => {
    expect(
      enquirySchema.safeParse({
        full_name: 'Test User',
        phone: '9876543210',
        consent_given: false,
      }).success
    ).toBe(false);

    expect(
      enquirySchema.safeParse({
        full_name: 'Spam Bot',
        phone: '9876543210',
        consent_given: true,
        website_hp: 'http://spam.example',
      }).success
    ).toBe(false);
  });

  it('preserves all requested catalog counts without omissions', () => {
    expect(PRODUCTION_SERVICES).toHaveLength(21);
    expect(RECORDING_SERVICES).toHaveLength(11);
    expect(ACADEMY_COURSES).toHaveLength(25); // 19 music + 6 DAW
    const adminItems = ADMIN_SIDEBAR_GROUPS.flatMap((g) => g.items);
    expect(adminItems).toHaveLength(47);
  });
});
