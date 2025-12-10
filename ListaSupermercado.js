import React, { useState, useEffect } from 'react';
import axios from 'axios';


const normalizeName = (name) => {
  return name.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
};

const ListaSupermercado = () => {
  const [itens, setItens] = useState([]);
  const [nome, setNome] = useState('');
  const [quantidade, setQuantidade] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchItens = () => {
    setLoading(true);
    axios.get('http://localhost:5000/api/lista')
      .then(response => {
        setItens(response.data);
        setLoading(false);
      })
      .catch(error => {
        console.error('Erro ao buscar os itens:', error);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchItens();
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nome || !quantidade) {
      return alert('Por favor, preencha todos os campos.');
    }

    const nomeNormalizado = normalizeName(nome);
    const quantidadeNumerica = parseInt(quantidade, 10);

    const itemExistente = itens.find(item => normalizeName(item.nome) === nomeNormalizado);

    if (itemExistente) {
      axios.post('http://localhost:5000/api/lista', {
        nome: nomeNormalizado,
        quantidade: quantidadeNumerica
      })
        .then(response => {
          setItens(prevItens =>
            prevItens.map(item =>
              item.id === itemExistente.id
                ? { ...item, quantidade: response.data.quantidade }
                : item
            )
          );
          setNome('');
          setQuantidade('');
          alert('Quantidade atualizada com sucesso!');
        })
        .catch(error => {
          console.error('Erro ao atualizar o item:', error);
          alert('Erro ao atualizar a quantidade. Tente novamente.');
        });
    } else {
      setLoading(true);
      axios.post('http://localhost:5000/api/lista', {
        nome: nomeNormalizado,
        quantidade: quantidadeNumerica
      })
        .then(response => {
          setItens(prevItens => [...prevItens, response.data]);
          setNome('');
          setQuantidade('');
          setLoading(false);
          alert('Item adicionado com sucesso!');
        })
        .catch(error => {
          console.error('Erro ao adicionar item:', error);
          alert('Erro ao adicionar item. Tente novamente.');
          setLoading(false);
        });
    }
  };

  const handleDelete = (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este item?')) return;

    setLoading(true);
    axios.delete(`http://localhost:5000/api/lista/${id}`)
      .then(() => {
        fetchItens();
        setLoading(false);
        alert('Item deletado com sucesso!');
      })
      .catch(error => {
        console.error('Erro ao excluir item:', error);
        alert('Erro ao excluir item. Tente novamente.');
        setLoading(false);
      });
  };

  return (
    <div className="container">
      <h1>Praticando API List</h1>

      <form onSubmit={handleSubmit} className="form">
        <input
          type="text"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          placeholder="Nome do item"
          required
        />
        <input
          type="number"
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
          placeholder="Quantidade"
          required
        />
        <button type="submit" disabled={loading} className="btn-submit">
          Adicionar Item
        </button>
      </form>

      {loading && <p className="loading">Carregando...</p>}

      <h2>Itens na lista:</h2>

      <ul className="lista">
        {itens.map(item => (
          <li key={item.id} className="item">
            {item.nome} - Quantidade: {item.quantidade}
            <button
              onClick={() => handleDelete(item.id)}
              disabled={loading}
              className="btn-delete"
            >
              Excluir
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ListaSupermercado;
