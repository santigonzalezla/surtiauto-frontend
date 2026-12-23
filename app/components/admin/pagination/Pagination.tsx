import Link from 'next/link';
import {buildPageList} from '@/lib/admin-products.util';
import styles from './pagination.module.css';

interface PaginationProps
{
    currentPage:  number;
    totalPages:   number;
    buildHref:    (page: number) => string;
    summary:      string;   // "Mostrando 1–20 de 248"
}

// Paginación del panel: enlaces reales (se pueden abrir en otra pestaña) con la página actual marcada
const Pagination = ({currentPage, totalPages, buildHref, summary}: PaginationProps) =>
(
    <div className={styles.bar}>
        <p className={styles.summary}>{summary}</p>
        {totalPages > 1 && (
            <nav aria-label="Páginas">
                <ul className={styles.pages}>
                    {buildPageList(currentPage, totalPages).map((page, position) => (
                        <li key={page === 'gap' ? `gap-${position}` : page}>
                            {page === 'gap'
                                ? <span className={styles.gap} aria-hidden="true">…</span>
                                : (
                                    <Link
                                        href={buildHref(page)}
                                        className={styles.page}
                                        aria-current={page === currentPage ? 'page' : undefined}
                                        aria-label={`Página ${page}`}
                                        scroll={false}
                                    >
                                        {page}
                                    </Link>
                                )}
                        </li>
                    ))}
                </ul>
            </nav>
        )}
    </div>
);

export default Pagination;
