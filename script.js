(function () {
  var pix = document.getElementById('pix');
  var chave = pix.dataset.chave.trim();
  var titular = pix.dataset.titular.trim();
  var texto = document.getElementById('chave');
  var botao = document.getElementById('copiar');
  var aviso = document.getElementById('aviso');
  var espera;

  if (!chave) return;

  texto.textContent = chave;
  botao.disabled = false;
  if (titular) {
    var t = document.getElementById('titular');
    t.textContent = 'Em nome de ' + titular;
    t.hidden = false;
  }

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
      botao.textContent = 'Chave copiada!';
      aviso.textContent = 'Agora é só colar no Pix do seu banco. A Maya agradece!';
      espera = setTimeout(function () {
        botao.textContent = 'Copiar chave Pix';
        aviso.textContent = '';
      }, 6000);
    } else {
      getSelection().selectAllChildren(texto);
      aviso.textContent = 'A cópia automática não funcionou neste navegador. A chave já está selecionada: segure nela e toque em Copiar.';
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
