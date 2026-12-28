import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

type PaginationBarProps = {
    currentPage: number;
    totalItems: number;
    pageSize: number;
    itemLabel: string;
    onPageChange: (page: number) => void;
};

function buildPageNumbers(
    currentPage: number,
    totalPages: number,
): (number | 'ellipsis')[] {
    if (totalPages <= 7) {
        return Array.from({ length: totalPages }, (_, index) => index + 1);
    }

    const pages: (number | 'ellipsis')[] = [1];
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    if (start > 2) {
        pages.push('ellipsis');
    }

    for (let page = start; page <= end; page++) {
        pages.push(page);
    }

    if (end < totalPages - 1) {
        pages.push('ellipsis');
    }

    pages.push(totalPages);

    return pages;
}

export function PaginationBar({
    currentPage,
    totalItems,
    pageSize,
    itemLabel,
    onPageChange,
}: PaginationBarProps) {
    if (totalItems === 0) {
        return null;
    }

    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safePage = Math.min(Math.max(1, currentPage), totalPages);
    const from = (safePage - 1) * pageSize + 1;
    const to = Math.min(safePage * pageSize, totalItems);
    const pageItems = buildPageNumbers(safePage, totalPages);

    return (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <p className="text-xs text-slate-600 dark:text-slate-400">
                Menampilkan{' '}
                <span className="font-bold text-slate-900 dark:text-white">
                    {from}
                </span>{' '}
                sampai{' '}
                <span className="font-bold text-slate-900 dark:text-white">
                    {to}
                </span>{' '}
                dari{' '}
                <span className="font-bold text-slate-900 dark:text-white">
                    {totalItems}
                </span>{' '}
                {itemLabel}
            </p>

            {totalPages > 1 && (
                <div className="flex flex-wrap items-center gap-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 px-2.5 text-xs"
                        disabled={safePage <= 1}
                        onClick={() => onPageChange(safePage - 1)}
                    >
                        <ChevronLeft className="mr-1 size-3.5" />
                        Sebelumnya
                    </Button>

                    {pageItems.map((item, index) =>
                        item === 'ellipsis' ? (
                            <span
                                key={`ellipsis-${index}`}
                                className="px-1.5 text-xs font-semibold text-slate-400"
                            >
                                …
                            </span>
                        ) : (
                            <button
                                key={item}
                                type="button"
                                onClick={() => onPageChange(item)}
                                className={`inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2.5 text-xs font-bold transition ${
                                    item === safePage
                                        ? 'border-[#1e40af] bg-[#1e40af] text-white shadow-2xs'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                                }`}
                            >
                                {item}
                            </button>
                        ),
                    )}

                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="h-8 px-2.5 text-xs"
                        disabled={safePage >= totalPages}
                        onClick={() => onPageChange(safePage + 1)}
                    >
                        Berikutnya
                        <ChevronRight className="ml-1 size-3.5" />
                    </Button>
                </div>
            )}
        </div>
    );
}
