import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';

const app = express();
const PORT = process.env.PORT || 5000;

//"banco de dados"
const dataFilePath = path.join(process.cwd(), 'server.json');

app.use(cors());
app.use(express.json());


// Padroniza e remove acentuação
const normalizeName = (name) => 
  name.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();


const readData = () => {
  try {
    const data = fs.readFileSync(dataFilePath, 'utf-8');
    return JSON.parse(data);
  } catch (err) {
    console.error('Erro ao ler o arquivo JSON:', err);
    return [];
  }
};


const writeData = (data) => {
  try {
    fs.writeFileSync(dataFilePath, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Erro ao escrever no arquivo JSON:', err);
  }
};

app.get('/api/lista', (req, res) => {
  const lista = readData();
  return res.json(lista);
});


app.post('/api/lista', (req, res) => {
  const { nome, quantidade } = req.body;

  if (!nome || quantidade === undefined) {
    return res.status(400).json({ message: 'Nome e quantidade são obrigatórios.' });
  }

  const nomeNormalizado = normalizeName(nome);
  const quantidadeNum = parseInt(quantidade, 10);

  if (isNaN(quantidadeNum)) {
    return res.status(400).json({ message: 'Quantidade inválida.' });
  }

  const lista = readData();
  const itemExistente = lista.find(
    (item) => normalizeName(item.nome) === nomeNormalizado
  );

  // atualiza quantidade
  if (itemExistente) {
    itemExistente.quantidade += quantidadeNum;
    writeData(lista);
    return res.status(200).json(itemExistente);
  }

  // cria novo item
  const novoItem = {
    id: Date.now(),
    nome,
    quantidade: quantidadeNum,
  };

  lista.push(novoItem);
  writeData(lista);

  return res.status(201).json(novoItem);
});

// DELETE → Remove item da lista
app.delete('/api/lista/:id', (req, res) => {
  const id = parseInt(req.params.id);

  if (isNaN(id)) {
    return res.status(400).json({ message: 'ID inválido.' });
  }

  const lista = readData();
  const existe = lista.some(item => item.id === id);

  if (!existe) {
    return res.status(404).json({ message: 'Item não encontrado.' });
  }

  const novaLista = lista.filter(item => item.id !== id);
  writeData(novaLista);

  return res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
