import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import Navbar from '@/components/Navbar';
import HomeClient from './HomeClient';

export default async function HomePage() {
  const user = await getSessionUser();
  if (!user) redirect('/login');

  return (
    <div className="flex flex-col min-h-screen" data-testid="home-page">
      <Navbar username={user.username} />
      <HomeClient />
    </div>
  );
}
