import MarketingLayout from '../components/MarketingLayout';
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from '@/components/ui/empty';

interface Props {
    error: {
        status: number;
        message: string;
    };
}

export default function Error({ error }: Props) {
    return (
        <MarketingLayout>
            <Empty>
                <EmptyHeader>
                    <EmptyTitle>{error.status}</EmptyTitle>
                    <EmptyDescription>{error.message}</EmptyDescription>
                </EmptyHeader>
            </Empty>
        </MarketingLayout>
    );
}
