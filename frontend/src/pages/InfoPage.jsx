import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { Mail, Phone, MapPin, ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';

const INFO_CONTENT = {
  about: {
    eyebrow: 'OUR STUDIO',
    title: 'About NEW AURA',
    sections: [
      {
        heading: 'Designed for Those Who Never Follow the Ordinary',
        body: 'Born in Bengaluru’s Indiranagar design district, NEW AURA creates contemporary menswear grounded in architectural proportions, heavyweight organic cottons, and honest everyday pricing.',
      },
      {
        heading: 'Fabric & Craftsmanship First',
        body: 'Every drop undergoes wash-shrinkage testing, enzyme bio-finishing, and stitch reinforcement. From 260 GSM boxy tees to 420 GSM French terry hoodies and 12.5 oz stretch denim, we build garments designed to outlast trends.',
      },
    ],
  },
  contact: {
    eyebrow: 'CONCIERGE',
    title: 'Contact Us',
    sections: [
      {
        heading: 'Customer Care Hours',
        body: 'Monday to Saturday, 9:30 AM – 7:30 PM IST. Reach out regarding sizing guidance, order tracking, bulk inquiries, or press collaborations.',
      },
    ],
  },
  faqs: {
    eyebrow: 'HELP CENTER',
    title: 'Frequently Asked Questions',
    sections: [
      {
        heading: 'How do oversized fits run?',
        body: 'Our oversized t-shirts and hoodies feature intentional drop shoulders and wider chest widths. Order your regular size for the intended relaxed silhouette, or size down one size for a closer fit.',
      },
      {
        heading: 'How long does shipping take?',
        body: 'Orders are dispatched within 24 hours. Metro cities typically receive delivery within 2–4 business days, while pan-India non-metro PIN codes take 4–6 business days.',
      },
      {
        heading: 'Is Cash on Delivery available?',
        body: 'Yes, Cash on Delivery (COD) is supported across serviceable PIN codes at zero extra charge.',
      },
    ],
  },
  'shipping-policy': {
    eyebrow: 'LOGISTICS',
    title: 'Shipping Policy',
    sections: [
      {
        heading: 'Free Express Shipping',
        body: 'Orders above ₹999 qualify for complimentary express shipping across India. Orders below ₹999 incur a flat ₹79 shipping fee.',
      },
      {
        heading: 'Dispatch & Tracking',
        body: 'All confirmed orders ship within 1 business day from our fulfilment hub. Tracking updates appear automatically in your Customer Dashboard under My Orders.',
      },
    ],
  },
  'return-policy': {
    eyebrow: 'EXCHANGES & RETURNS',
    title: 'Return & Exchange Policy',
    sections: [
      {
        heading: '30-Day Easy Returns',
        body: 'Unused, unwashed items with original tags intact may be returned or exchanged for a different size within 30 days of delivery.',
      },
      {
        heading: 'Order Cancellation',
        body: 'Orders in Pending or Confirmed status can be cancelled directly from your Order Details page with instant inventory release.',
      },
    ],
  },
  'privacy-policy': {
    eyebrow: 'DATA PROTECTION',
    title: 'Privacy Policy',
    sections: [
      {
        heading: 'How We Protect Your Information',
        body: 'NEW AURA uses industry-standard bcrypt password hashing and encrypted JWT sessions. Your shipping details and order history are strictly accessible only to you and authorized fulfilment staff.',
      },
    ],
  },
  terms: {
    eyebrow: 'LEGAL',
    title: 'Terms & Conditions',
    sections: [
      {
        heading: 'Storefront Terms',
        body: 'All prices are listed in Indian Rupees (INR) inclusive of applicable taxes. Promotional coupon codes are subject to minimum order thresholds and expiration dates.',
      },
    ],
  },
};

export default function InfoPage() {
  const { page } = useParams();
  const { settings } = useStore();
  const content = INFO_CONTENT[page] || INFO_CONTENT.about;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
      <div>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-500 hover:text-neutral-950 mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Store
        </Link>
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-red-700">{content.eyebrow}</p>
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold mt-1">{content.title}</h1>
      </div>

      <div className="space-y-6 border-t border-neutral-200 pt-8">
        {content.sections.map((sec) => (
          <div key={sec.heading} className="space-y-2">
            <h2 className="text-base font-bold text-neutral-950">{sec.heading}</h2>
            <p className="text-sm text-neutral-600 leading-relaxed">{sec.body}</p>
          </div>
        ))}
      </div>

      <div className="bg-neutral-50 border border-neutral-200 p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="flex items-start gap-2.5">
          <Mail className="w-4 h-4 text-neutral-900 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold uppercase tracking-wider">Email</p>
            <p className="text-neutral-600 mt-0.5">{settings?.contactEmail || 'care@newaura.in'}</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <Phone className="w-4 h-4 text-neutral-900 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold uppercase tracking-wider">Phone</p>
            <p className="text-neutral-600 mt-0.5">{settings?.contactPhone || '+91 80 4568 9200'}</p>
          </div>
        </div>
        <div className="flex items-start gap-2.5">
          <MapPin className="w-4 h-4 text-neutral-900 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold uppercase tracking-wider">Studio</p>
            <p className="text-neutral-600 mt-0.5">
              {settings?.contactAddress || 'Indiranagar, Bengaluru 560038'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
