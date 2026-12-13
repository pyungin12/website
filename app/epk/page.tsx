import { Metadata } from 'next';
import { EpkContent } from '@/components/epk-content';

export const metadata: Metadata = {
  title: 'EPK | P Yungin',
  description: 'Electronic Press Kit for P Yungin - A&R, Press & Playlist Resources',
  robots: 'noindex, nofollow',
};

export default function EpkPage() {
  return (
    <EpkContent />
  );
}
