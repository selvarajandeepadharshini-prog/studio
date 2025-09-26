'use client';

import type { User } from '@/lib/definitions';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { toggleFollowAction } from '@/lib/actions';
import { useTransition } from 'react';
import { Loader } from 'lucide-react';

function FollowButton({ targetUserId, currentUserId }: { targetUserId: string, currentUserId: string }) {
  const [isPending, startTransition] = useTransition();
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => startTransition(() => toggleFollowAction(targetUserId, currentUserId))}
      disabled={isPending}
    >
      {isPending ? <Loader className="animate-spin" size={16} /> : 'Follow'}
    </Button>
  );
}

export function WhoToFollow({ users }: { users: User[] }) {
  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="font-headline">Who to Follow</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {users.map((user) => (
          <div key={user.id} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar>
                <AvatarImage src={user.avatarUrl} alt={user.name} />
                <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <Link href="#" className="font-semibold hover:underline">
                  {user.name}
                </Link>
                <p className="text-sm text-muted-foreground">@{user.handle}</p>
              </div>
            </div>
            {/* In a real app, current user would come from auth context */}
            <FollowButton targetUserId={user.id} currentUserId="user-1" />
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
