import styles from './ExpenseRow.module.css';

function ExpenseRow({ title, category, date, amount, status, type, onClick }) {

    // Define as cores com base no status (Verde para PAGA, Vermelho para PENDENTE)
    const isPaga = status === 'PAGA';

    return (
        <div className={styles.expenseRow} onClick={onClick} role="button" tabIndex={0} onKeyDown={event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onClick(); } }}>
            <div className={styles.expenseRowContent}>
                <h2>{title}</h2>

                {/* Data e Status agrupados para ficarem lado a lado harmonicamente */}
                <div className={styles.dateStatus}>
                    <p>{date}</p>
                    <span className={`${styles.status} ${isPaga ? 'status-paid' : 'status-pending'}`}>
                        {status === 'PAGA' ? (type === 'INCOME' ? 'Recebida' : 'Paga') : 'Pendente'}
                    </span>
                </div>

                <div>
                    <p className={styles.categoryTag}>{category?.name || category}</p>
                    <p className={styles.expenseValue}>{type === 'INCOME' ? '+ ' : '− '}R${Number(amount || 0).toFixed(2).replace('.', ',')}</p>
                </div>
            </div>
        </div>
    )
}

export default ExpenseRow;
