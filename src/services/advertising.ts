import { callEdgeFunction, insertRow } from '@/api/client';

export interface AdvertisingInquiry {
  name: string;
  email: string;
  brand_name: string;
  message: string;
}

export async function submitAdvertisingInquiry(inquiry: AdvertisingInquiry): Promise<void> {
  await insertRow('advertising_inquiries', inquiry);

  try {
    await callEdgeFunction('advertising-email', { method: 'POST', body: inquiry });
  } catch {
    // veritabanına kayıt başarılı, e-posta bildirimi başarısız olsa da forma başarı göster
  }
}
