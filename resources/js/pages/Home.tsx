import { Link } from '@inertiajs/react';
import { KeyRoundIcon } from 'lucide-react';
import MarketingLayout from '../components/MarketingLayout';
import { Button } from '@/components/ui/button';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty';

export default function Home() {
    return (
        <MarketingLayout>
            <Empty>
                <EmptyHeader>
                    <EmptyMedia variant="icon">
                        <KeyRoundIcon />
                    </EmptyMedia>
                    <EmptyTitle>Envy</EmptyTitle>
                    <EmptyDescription>
                        Store and manage environment variables for all of your projects in one place.
                        Organize variables by project and environment, switch between environments, and
                        download ready-to-use .env files. Every page is also a JSON API.
                    </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                    <div className="flex items-center justify-center gap-2">
                        <Button render={<Link href="/login" />}>Log in</Button>
                        <Button variant="outline" render={<Link href="/register" />}>
                            Create an account
                        </Button>
                    </div>
                </EmptyContent>
            </Empty>
        </MarketingLayout>
    );
}
