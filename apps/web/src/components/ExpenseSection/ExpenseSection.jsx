import { civilDate } from '../../utils/format';
import { useEffect, useState } from 'react';
import api from '../../services/api';
import styles from './ExpenseSection.module.css';
import ExpenseRow from '../ExpenseRow/ExpenseRow';

function ExpenseSection({ onExpenseClick, categories = [], refreshVersion }) {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [filters, setFilters] = useState({});
    const [page, setPage] = useState(1);
    const [result, setResult] = useState(null);
    const [retry, setRetry] = useState(0);
    const { status = '', date = '', categoryId = '', minAmount = '', type = '' } = filters;
    const activeFiltersCount = Object.values(filters).filter(Boolean).length;
    const limit = 50;
    const loading = result?.filters !== filters || result.page !== page || result.refreshVersion !== refreshVersion || result.retry !== retry;
    useEffect(() => {
        const controller = new AbortController();
        const params = { page, limit };
        for (const key of ['status', 'categoryId', 'minAmount', 'type']) if (filters[key]) params[key] = filters[key];
        if (filters.date) params.startDate = params.endDate = filters.date;
        api.get('/entries', { params, signal: controller.signal }).then(response => {
            if (controller.signal.aborted) return;
            const total = Number(response.headers['x-total-count']);
            const lastPage = Math.max(1, Math.ceil(total / limit));
            if (page > lastPage) setPage(lastPage);
            else setResult({ filters, page, refreshVersion, retry, entries: response.data, total });
        }).catch(() => {
            if (!controller.signal.aborted) setResult({ filters, page, refreshVersion, retry, error: true });
        });
        return () => controller.abort();
    }, [page, filters, refreshVersion, retry]);
    function filter(key, value) { setFilters(current => ({ ...current, [key]: value })); setPage(1); }
    function clearFilters() { setFilters({}); setPage(1); }

    return (
        <section className={styles.expenseSection}>
            <div className={styles.expenseSectionContent}>

                {/* CABEÇALHO COM POSITION RELATIVE */}
                <div className={styles.expenseSectionHeader}>
                    <div>
                        <h2>Histórico financeiro</h2>
                        <span className={styles.expenseCount}>
                            {loading || result.error ? 'Total: —' : `Total: ${result.total}`}
                        </span>
                    </div>

                    {/* Botão para abrir o Filtro */}
                    <div className={styles.filterButton} onClick={() => setIsFilterOpen(!isFilterOpen)}>
                        <span className="material-symbols-outlined">
                            tune
                        </span>
                        {activeFiltersCount > 0 && (
                            <span className={styles.filterBadge}>{activeFiltersCount}</span>
                        )}
                    </div>

                    {/* A JANELA FLUTUANTE (DROPDOWN) */}
                    {isFilterOpen && (
                        <div className={styles.filterDropdown}>
                            {/* Botão de Fechar no topo direito */}
                            <button className={styles.closeFilterButton} onClick={() => setIsFilterOpen(false)}>
                                <p>×</p>
                            </button>

                            <select className={styles.filterInput} value={status} onChange={e => filter('status', e.target.value)}>
                                <option value="">Status...</option>
                                <option value="PAGA">Pagos / recebidos</option>
                                <option value="PENDENTE">Pendentes</option>
                            </select>

                            <select aria-label="Filtrar tipo de lançamento" className={styles.filterInput} value={type} onChange={e => filter('type', e.target.value)}><option value="">Ganhos e despesas</option><option value="EXPENSE">Despesas</option><option value="INCOME">Ganhos</option></select>
                            <select className={styles.filterInput} value={categoryId} onChange={e => filter('categoryId', e.target.value)}>
                                <option value="">Categoria...</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                                ))}
                            </select>

                            <input
                                className={styles.filterInput}
                                type="date"
                                title="Data Específica"
                                value={date}
                                onChange={e => filter('date', e.target.value)}
                            />

                            <input
                                className={styles.filterInput}
                                type="number"
                                placeholder="Valor Mínimo (Ex: 100)"
                                value={minAmount}
                                onChange={e => filter('minAmount', e.target.value)}
                            />

                            {/* Botão de limpar (aparece se houver filtro ativo) */}
                            {activeFiltersCount > 0 && (
                                <button className={styles.clearButton} onClick={clearFilters}>
                                    Limpar Filtros
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* LISTAGEM DAS DESPESAS */}
                <div className={styles.containerRows}>
                    {loading ? (
                        <p className={styles.message}>Carregando...</p>
                    ) : result.error ? (
                        <div role="alert"><p className={styles.message}>Não foi possível carregar o histórico.</p><button className={styles.clearButton} onClick={() => setRetry(value => value + 1)}>Tentar novamente</button></div>
                    ) : result.entries.length > 0 ? (
                        result.entries.map((expense) => {
                            const categoryObject = categories.find(cat => cat.id === expense.categoryId);
                            return (
                                <ExpenseRow
                                    key={expense.id}
                                    title={expense.title}
                                    category={categoryObject || { name: 'Sem Categoria' }}
                                    date={civilDate(expense.date)}
                                    description={expense.description}
                                    amount={expense.amount}
                                    status={expense.status}
                                    type={expense.type}
                                    onClick={() => onExpenseClick(expense)}
                                />
                            )
                        })
                    ) : (
                        <p className={styles.message}>Nenhuma despesa bate com esses filtros.</p>
                    )}
                </div>
                {!loading && result.total > limit && <nav aria-label="Páginas do histórico" className={styles.pagination}>
                    <button className={styles.clearButton} disabled={page === 1} onClick={() => setPage(page - 1)}>Anterior</button>
                    <span>Página {page} de {Math.ceil(result.total / limit)}</span>
                    <button className={styles.clearButton} disabled={page * limit >= result.total} onClick={() => setPage(page + 1)}>Próxima</button>
                </nav>}
            </div>
        </section>
    )
}

export default ExpenseSection;
