import { Link } from '@inertiajs/react';

type PaginationProps = {
    links: {
        url: string | null;
        label: string;
        active: boolean;
    }[];
};

export function Pagination({ links }: PaginationProps) {
    if (!links || links.length <= 3) {
        return null;
    }

    return (
        <nav
            className="flex items-center justify-center gap-1 py-4"
            aria-label="Pagination"
        >
            {links.map((link, index) => {
                if (link.url === null) {
                    return (
                        <span
                            key={index}
                            className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md px-3 py-1.5 text-xs text-muted-foreground opacity-50"
                            dangerouslySetInnerHTML={{ __html: link.label }}
                        />
                    );
                }

                return (
                    <Link
                        key={index}
                        href={link.url}
                        className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                            link.active
                                ? 'bg-primary text-primary-foreground shadow-sm'
                                : 'text-foreground hover:bg-muted'
                        }`}
                        dangerouslySetInnerHTML={{ __html: link.label }}
                        preserveScroll
                    />
                );
            })}
        </nav>
    );
}
