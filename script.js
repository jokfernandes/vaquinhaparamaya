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
})();
