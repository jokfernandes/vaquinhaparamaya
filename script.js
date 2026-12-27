(function () {
  // Barras da meta: os números ficam no <main> do index.html
  var dados = document.getElementById('vaquinha').dataset;
  var arrecadado = Number(dados.arrecadado) || 0;
  var meta = Number(dados.meta);
  var pct = Math.min(100, arrecadado / meta * 100);
  var falta = meta - arrecadado;
  var dia = dados.atualizado.split('-').reverse().slice(0, 2).join('/');

  function reais(n) {
    var casas = n % 1 ? 2 : 0;
    return n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: casas, maximumFractionDigits: casas });
  }

  document.querySelectorAll('[data-meta].meta').forEach(function (bloco) {
    bloco.querySelector('[data-arrecadado]').textContent = reais(arrecadado);
    bloco.querySelector('[data-total]').textContent = reais(meta);
    var trilho = bloco.querySelector('.trilho');
    trilho.setAttribute('aria-valuenow', Math.floor(pct));
    trilho.firstElementChild.style.width = pct + '%';
    trilho.classList.toggle('com-valor', arrecadado > 0);
    bloco.querySelector('[data-nota]').textContent =
      falta <= 0 ? 'Chegamos na meta! Atualizado em ' + dia + '.' :
      arrecadado > 0 ? 'Faltam ' + reais(falta) + '. Atualizado em ' + dia + '.' :
      'A vaquinha acabou de começar. Seja a primeira pessoa a ajudar!';
  });

  var pix = document.getElementById('pix');
  var texto = document.getElementById('chave');
  var chave = texto.textContent.trim();
  var botao = document.getElementById('copiar');
  var aviso = document.getElementById('aviso');
  var espera;

  // Navegadores embutidos (Instagram, Facebook) às vezes bloqueiam a API nova
  function copiarAntigo() {
    var campo = document.createElement('textarea');
    campo.value = chave;
    campo.readOnly = true;
    campo.style.cssText = 'position:fixed;top:0;opacity:0;font-size:16px';
    document.body.appendChild(campo);
    campo.select();
    campo.setSelectionRange(0, chave.length);
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    campo.remove();
    botao.focus({ preventScroll: true });
    return ok;
  }

  function mostrar(ok) {
    clearTimeout(espera);
    if (ok) {
      pix.classList.remove('balanca');
      void pix.offsetWidth; // reinicia o balanço a cada cópia
      pix.classList.add('balanca');
      botao.textContent = 'Código copiado!';
      aviso.textContent = 'Agora é só colar no app do seu banco. A Maya agradece!';
      espera = setTimeout(function () {
        botao.textContent = 'Copiar código Pix';
        aviso.textContent = '';
      }, 6000);
    } else {
      texto.classList.add('inteira');
      getSelection().selectAllChildren(texto);
      aviso.textContent = 'A cópia automática não funcionou neste navegador. O código já está selecionado: segure nele e toque em Copiar.';
    }
  }

  botao.addEventListener('click', function () {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(chave).then(
        function () { mostrar(true); },
        function () { mostrar(copiarAntigo()); }
      );
    } else {
      mostrar(copiarAntigo());
    }
  });

  // Compartilhar: janela com duas opções, story ou link
  var link = document.querySelector('link[rel="canonical"]').href;
  var convite = 'A Maya tem 11 anos, está internada e precisa de uma cirurgia para retirar um tumor maligno. Conheça a história dela e, se puder, ajude:';

  var janela = document.getElementById('partilha');
  var recado = document.getElementById('recado');
  var arte = null; // arquivo do story, carregado ao abrir a janela

  function copiarTexto(t) {
    return navigator.clipboard && navigator.clipboard.writeText
      ? navigator.clipboard.writeText(t) : Promise.reject();
  }

  document.querySelectorAll('[data-compartilhar]').forEach(function (b) {
    b.addEventListener('click', function () {
      recado.textContent = '';
      janela.showModal();
      if (!arte) {
        fetch('fotos/story-maya.jpg').then(function (r) {
          if (!r.ok) throw r.status;
          return r.blob();
        }).then(function (dados) {
          arte = new File([dados], 'story-maya.jpg', { type: 'image/jpeg' });
        }).catch(function () {}); // sem o arquivo, o botão baixa a imagem
      }
    });
  });
  document.getElementById('fechar-partilha').addEventListener('click', function () { janela.close(); });
  janela.addEventListener('click', function (e) { if (e.target === janela) janela.close(); });

  // Story: o celular abre a lista de apps já com a imagem. O link vai copiado,
  // porque no Instagram ele só fica clicável pela figurinha "Link".
  document.getElementById('postar-story').addEventListener('click', function () {
    var copia = copiarTexto(link).then(function () { return true; }, function () { return false; });
    var celular = matchMedia('(pointer: coarse)').matches;
    var abre = celular && arte && navigator.canShare && navigator.canShare({ files: [arte] });
    if (abre) {
      navigator.share({ files: [arte] }).catch(function (e) { if (e.name !== 'AbortError') baixar(); });
    } else {
      baixar();
    }
    copia.then(function (ok) {
      recado.textContent = (abre ? 'Escolha o Instagram e depois Stories. ' : 'Imagem baixada! Poste no seu story. ') +
        (ok ? 'O link já está copiado: cole na figurinha Link.' : 'Na figurinha Link, use: ' + link);
    });
  });

  function baixar() {
    var a = document.createElement('a');
    a.href = 'fotos/story-maya.jpg';
    a.download = 'story-maya.jpg';
    a.click();
  }

  document.getElementById('enviar-link').addEventListener('click', function () {
    if (navigator.share) {
      navigator.share({ title: 'Vamos ajudar a Maya a voltar para casa?', text: convite, url: link }).catch(function () {});
      return;
    }
    copiarTexto(convite + ' ' + link).then(function () {
      recado.textContent = 'Mensagem e link copiados! Cole no WhatsApp ou onde quiser.';
    }, function () {
      recado.textContent = 'Copie e envie este link: ' + link;
    });
  });

  // "Quero ajudar" leva até o botão de copiar já visível. Se a tela for alta,
  // mostra a plaquinha desde o título; se for baixa, prioriza QR code e botão.
  var titulo = document.getElementById('titulo-ajudar');
  document.querySelectorAll('a[href="#ajudar"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      var doTitulo = titulo.getBoundingClientRect().top - 24;
      var ateBotao = botao.getBoundingClientRect().bottom + 24 - innerHeight;
      scrollBy({ top: Math.max(doTitulo, ateBotao) });
      titulo.focus({ preventScroll: true });
      history.replaceState(null, '', '#ajudar');
    });
  });

  // Botão fixo no celular: some no topo e quando o Pix está na tela
  var fixo = document.getElementById('fixo');
  if ('IntersectionObserver' in window) {
    var visiveis = new Set([1]);
    var olho = new IntersectionObserver(function (itens) {
      visiveis.delete(1);
      itens.forEach(function (i) {
        // passar do Pix também conta: não faz sentido voltar a pedir
        if (i.isIntersecting || i.boundingClientRect.top > 0 && i.target.id === 'ir-ajudar') visiveis.add(i.target);
        else visiveis.delete(i.target);
      });
      var mostra = !visiveis.size;
      fixo.classList.toggle('visivel', mostra);
      fixo.tabIndex = mostra ? 0 : -1;
      fixo.setAttribute('aria-hidden', String(!mostra));
    });
    olho.observe(document.getElementById('ir-ajudar'));
    olho.observe(document.getElementById('ajudar'));
  }

  // Texto justificado sem buracos: testa variações mínimas de espaço entre letras
  // em cada parágrafo e fica com a que deixa a linha mais aberta menos aberta.
  var paragrafos = document.querySelectorAll('.caixa p:not(.destaque), .resumo');
  var AJUSTES = [0, .004, -.004, .008, -.008, .012, -.012, .016, -.016, .02, -.02, .025, .03];

  function maiorEspaco(p) {
    var no = p.firstChild, t = no.data, r = document.createRange(), maior = 0;
    for (var i = t.indexOf(' '); i > -1; i = t.indexOf(' ', i + 1)) {
      r.setStart(no, i);
      r.setEnd(no, i + 1);
      maior = Math.max(maior, r.getBoundingClientRect().width);
    }
    return maior / parseFloat(getComputedStyle(p).fontSize);
  }

  function ajustarTexto() {
    paragrafos.forEach(function (p) {
      var melhor = 0, menor = Infinity;
      AJUSTES.forEach(function (a) {
        p.style.letterSpacing = a + 'em';
        var nota = maiorEspaco(p) + Math.abs(a) * 2; // prefere mexer pouco
        if (nota < menor) { menor = nota; melhor = a; }
      });
      p.style.letterSpacing = melhor + 'em';
    });
  }

  var largura = 0, quadro;
  function aoRedimensionar() {
    if (innerWidth === largura) return;
    largura = innerWidth;
    cancelAnimationFrame(quadro);
    quadro = requestAnimationFrame(ajustarTexto);
  }
  addEventListener('resize', aoRedimensionar);
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(aoRedimensionar);
})();
