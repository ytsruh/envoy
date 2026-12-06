import { useEffect, useState } from 'react';
import { MonitorIcon, MoonIcon, SunIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

type Theme = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'envy-theme';

function applyTheme(theme: Theme) {
    const root = window.document.documentElement;
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const dark = theme === 'dark' || (theme === 'system' && systemDark);
    root.classList.toggle('dark', dark);
    root.style.colorScheme = dark ? 'dark' : 'light';
}

export default function ModeToggle() {
    const [theme, setTheme] = useState<Theme>('system');

    useEffect(() => {
        const stored = window.localStorage.getItem(STORAGE_KEY);
        const initial: Theme =
            stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
        setTheme(initial);
        applyTheme(initial);

        const mq = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = () => {
            const current = window.localStorage.getItem(STORAGE_KEY);
            if (current === null || current === 'system') applyTheme('system');
        };
        mq.addEventListener('change', onChange);
        return () => mq.removeEventListener('change', onChange);
    }, []);

    function select(next: Theme) {
        setTheme(next);
        window.localStorage.setItem(STORAGE_KEY, next);
        applyTheme(next);
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button variant="ghost" size="icon" aria-label="Toggle theme">
                        <SunIcon className="scale-100 rotate-0 transition-all dark:scale-0 dark:-rotate-90" />
                        <MoonIcon className="absolute scale-0 rotate-90 transition-all dark:scale-100 dark:rotate-0" />
                    </Button>
                }
            />
            <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                    <DropdownMenuItem onClick={() => select('light')} data-active={theme === 'light'}>
                        <SunIcon />
                        <span>Light</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => select('dark')} data-active={theme === 'dark'}>
                        <MoonIcon />
                        <span>Dark</span>
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => select('system')} data-active={theme === 'system'}>
                        <MonitorIcon />
                        <span>System</span>
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
