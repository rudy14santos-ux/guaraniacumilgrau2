document.addEventListener('DOMContentLoaded', () => {
  const path = location.pathname;

  // Contador de visitantes
  let visitas = localStorage.getItem('visitas') || 0;
  visitas++;
  localStorage.setItem('visitas', visitas);
  const contador = document.getElementById('visitas');
  if (contador) contador.textContent = visitas;

  // LOGIN
  if (path.includes('login.html')) {
    const form = document.getElementById('login-form');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const usuario = document.getElementById('usuario').value;
        const senha = document.getElementById('senha').value;

        if (usuario === 'rudy' && senha === '30062021') {
          localStorage.setItem('isAdmin', 'true');
          localStorage.setItem('usuarioLogado', usuario);
          window.location.href = 'admin.html';
        } else {
          alert('Usuário ou senha inválidos.');
        }
      });
    }
  }

  // ADMIN
  if (path.includes('admin.html')) {
    if (localStorage.getItem('isAdmin') !== 'true') {
      alert('Apenas administradores podem acessar esta página.');
      window.location.href = 'login.html';
    }

    const nome = localStorage.getItem('usuarioLogado');
    const nomeSpan = document.getElementById('usuario-nome');
    if (nomeSpan) nomeSpan.textContent = nome;

    const form = document.getElementById('form-noticia');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const titulo = document.getElementById('titulo').value;
        const conteudo = document.getElementById('conteudo').value;
        const imagemInput = document.getElementById('imagem');
        const categoria = prompt("Digite a categoria da notícia (ex: educacao, saude, eventos):") || 'geral';

        if (imagemInput.files.length > 0) {
          const reader = new FileReader();
          reader.onload = function () {
            salvarNoticia(titulo, conteudo, reader.result, categoria);
            form.reset();
          };
          reader.readAsDataURL(imagemInput.files[0]);
        } else {
          salvarNoticia(titulo, conteudo, '', categoria);
          form.reset();
        }
      });
    }

    renderizarNoticias();
  }

  // INDEX
  if (path.includes('index.html')) {
    renderizarNoticias();
  }
});

// SALVAR NOTÍCIA
function salvarNoticia(titulo, conteudo, imagemBase64, categoria) {
  const noticia = {
    id: Date.now(),
    titulo,
    conteudo,
    imagem: imagemBase64,
    categoria,
    autor: localStorage.getItem('usuarioLogado') || 'Anônimo',
    data: new Date().toLocaleString()
  };

  const noticias = JSON.parse(localStorage.getItem('noticias') || '[]');
  noticias.unshift(noticia);
  localStorage.setItem('noticias', JSON.stringify(noticias));
  renderizarNoticias();
}

// RENDERIZAR NOTÍCIAS
function renderizarNoticias(listaPersonalizada = null) {
  const container = document.getElementById('noticias-container');
  if (!container) return;

  const noticias = listaPersonalizada || JSON.parse(localStorage.getItem('noticias') || '[]');
  container.innerHTML = '';

  noticias.forEach(noticia => {
    const article = document.createElement('article');
    article.innerHTML = `
      <h3>${noticia.titulo}</h3>
      ${noticia.imagem ? `<img src="${noticia.imagem}" alt="Imagem da notícia">` : ''}
      <p>${noticia.conteudo}</p>
      <small>Categoria: ${noticia.categoria} | Publicado por: ${noticia.autor} em ${noticia.data}</small>
      ${location.pathname.includes('admin.html') ? `<br><button onclick="excluirNoticia(${noticia.id})">Excluir</button>` : ''}
    `;
    container.appendChild(article);
  });
}

// FILTRAR NOTÍCIAS POR CATEGORIA
function filtrar(categoria) {
  const todas = JSON.parse(localStorage.getItem('noticias') || '[]');
  const filtradas = categoria === 'todas' ? todas : todas.filter(n => n.categoria === categoria);
  renderizarNoticias(filtradas);
}

// EXCLUIR NOTÍCIA
function excluirNoticia(id) {
  const noticias = JSON.parse(localStorage.getItem('noticias') || '[]');
  const atualizadas = noticias.filter(n => n.id !== id);
  localStorage.setItem('noticias', JSON.stringify(atualizadas));
  renderizarNoticias();
}

// LOGOUT
function logout() {
  localStorage.removeItem('isAdmin');
  localStorage.removeItem('usuarioLogado');
  window.location.href = 'login.html';
}