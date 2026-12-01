import { civilDate, currency } from '../../utils/format';
import styles from './ExpenseDetails.module.css';
import loading from '../../assets/images/loading-blocks.gif';
import edit from '../../assets/images/edit.svg';
import trash from '../../assets/images/delete.svg';
import api from '../../services/api';
import ReceiptPanel from '../ReceiptPanel/ReceiptPanel';

function ExpenseDetails({ expense, onClose, onExpenseDeleted, onEdit, canEdit = true, canDelete = true, canAttach = true }) {
  // Proteção: Se por algum motivo o componente abrir sem uma despesa, não deixa o app crashar
  if (!expense) return (
    <>
      <div className={styles.loadingDisplay}>
        <div className={styles.loadingContent}>
          <img src={loading} alt="loading" />
          Carregando...
        </div>
      </div>
    </>
  );

  async function handleDelete() {
    // Confirmação antes de deletar
    const isConfirmed = window.confirm(`Tem certeza que deseja excluir a despesa "${expense.title}"?`);

    if (isConfirmed) {
      try {
        // Adicionando o prefixo /api para a chamada
        await api.delete(`/entries/${expense.id}`);
        alert('Despesa excluída com sucesso!');
        if (onExpenseDeleted) {
          onExpenseDeleted(); // Avisa o Dashboard que a despesa foi removida
        }
        onClose(); // Fecha o modal
      } catch (error) {
        console.error("Erro ao excluir despesa:", error);
        alert("Não foi possível excluir a despesa.");
      }
    }
  }

  // 1. Lógica de cores do status (igual ao ExpenseRow)
  const isPaga = expense.status === 'PAGA';

  return (
    <div className={styles.container}>

      {/* Cabeçalho com o botão de fechar e a Categoria estilo "tag" */}
      <div className={styles.header}>
        <h2 className={styles.title}>{expense.title}</h2>

        {/* Agrupamos a Data e o Status para ficarem alinhados lado a lado */}
        <div className={styles.dateStatus}>
          <p className={styles.date}>
            {civilDate(expense.date)}
          </p>

          {/* Etiqueta de Status */}
          <span className={`${styles.status} ${isPaga ? 'status-paid' : 'status-pending'}`}>
            {expense.status === 'PAGA' ? (expense.type === 'INCOME' ? 'Recebida' : 'Paga') : 'Pendente'}
          </span>
        </div>
      </div>

      <div className={styles.content}>
        <p className={styles.description}>{expense.description}</p>
      </div>

      {/* Bloco de destaque para o Valor da Despesa (bem grande, igual ao protótipo) */}
      <div className={styles.amountContainer}>
        <p className={styles.amountLabel}>{expense.type === 'INCOME' ? 'Valor do Ganho' : 'Valor da Despesa'}</p>
        <h3 className={styles.amountValue}>{currency(expense.amount)}</h3>
      </div>

      <div className={styles.categoryTag}>
        {/* A API retorna um objeto, então acessamos a propriedade 'name' */}
        <h4>{expense.category?.name}</h4>
      </div>

      {/* Botões de Ação para o CRUD completo (Editar e Eliminar) */}
      <div className={styles.actions}>
        {canEdit && <button className={styles.editButton} onClick={() => onEdit(expense)}>
          {/* Certifique-se de que a variável 'edit' está importada no topo do ficheiro */}
          <img src={edit} alt="Editar" />
        </button>}
        {canDelete && <button className={styles.deleteButton} onClick={handleDelete}>
          {/* Certifique-se de que a variável 'trash' está importada no topo do ficheiro */}
          <img src={trash} alt="Excluir" />
        </button>}
      </div>

      <ReceiptPanel entryId={expense.id} canAttach={canAttach} canEdit={canEdit} canDelete={canDelete} />

    </div>
  );
}

export default ExpenseDetails;
