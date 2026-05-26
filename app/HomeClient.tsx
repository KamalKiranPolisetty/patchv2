'use client';

import { useState } from 'react';
import DeviceTile from '@/components/DeviceTile';
import ChatPrompt from '@/components/ChatPrompt';

const DEVICES = [
  { title: 'VDI', icon: '🖥️' },
  { title: 'Printer', icon: '🖨️' },
  { title: 'Network', icon: '🌐' },
  { title: 'Laptop', icon: '💻' },
  { title: 'Email', icon: '📧' },
  { title: 'Software', icon: '⚙️' },
];

export default function HomeClient() {
  const [activeTile, setActiveTile] = useState<string | undefined>();

  return (
    <main data-testid="home-main" className="flex-1 pb-24">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 data-testid="home-heading" className="text-2xl font-bold text-slate-800 mb-2">
          How can we help you today?
        </h1>
        <p className="text-slate-500 mb-6 text-sm">Select a category or type your issue below</p>

        <section data-testid="device-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DEVICES.map(device => (
            <DeviceTile
              key={device.title}
              title={device.title}
              icon={device.icon}
              onClick={() => setActiveTile(device.title)}
            />
          ))}
        </section>

        {activeTile && (
          <p data-testid="active-tile-indicator" className="mt-4 text-sm text-indigo-600 font-medium">
            Context: <span className="font-bold">{activeTile}</span> — type your question below
          </p>
        )}
      </div>

      <ChatPrompt tileType={activeTile} />
    </main>
  );
}
