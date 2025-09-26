import Link from 'next/link';
import { Home, Users, Bell, Mail, User as UserIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

const navItems = [
  { href: '/', icon: Home, label: 'Home' },
  { href: '#', icon: Users, label: 'Explore' },
  { href: '#', icon: Bell, label: 'Notifications' },
  { href: '#', icon: Mail, label: 'Messages' },
  { href: '#', icon: UserIcon, label: 'Profile' },
];

export function MainNav({ userId }: { userId: string }) {
  return (
    <nav className="sticky top-24 space-y-2">
      <h2 className="px-4 text-lg font-semibold tracking-tight font-headline">
        Menu
      </h2>
      <div className="space-y-1">
        {navItems.map((item) => (
          <Button
            key={item.label}
            variant={item.label === 'Home' ? 'secondary' : 'ghost'}
            className="w-full justify-start font-body text-base"
            asChild
          >
            <Link href={item.href}>
              <item.icon className="mr-3 h-5 w-5" />
              {item.label}
            </Link>
          </Button>
        ))}
      </div>
    </nav>
  );
}
