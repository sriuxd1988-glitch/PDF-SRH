import React from 'react';
import Link from 'next/link';

export const metadata = {
  title: 'Testing — SimplifyPDF',
  description: 'SimplifyPDF testing workspace.',
};

export default function TestingPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center flex flex-col items-center gap-4">
      <h1 className="font-heading font-extrabold text-3xl sm:text-4xl text-[#181b20] dark:text-white">
        Testing
      </h1>
      <p className="text-sm sm:text-base text-[#4a5568] dark:text-[#94a3b8] max-w-xl">
        SimplifyPDF testing page.
      </p>
      <Link
        href="/"
        className="mt-2 px-6 py-2.5 rounded-full bg-[var(--primary-500)] hover:bg-[var(--primary-700)] text-white text-sm font-bold transition-colors"
      >
        Back to Home
      </Link>
    </div>
  );
}
