import { AppProviders } from '@/app/providers';
import { HomePlaceholder } from '@/features/home/HomePlaceholder';

export function App() {
    return (
        <AppProviders>
            <HomePlaceholder />
        </AppProviders>
    );
}