const botoes = document.querySelectorAll('.aba');
const secoes = document.querySelectorAll('.aba-conteudo');

botoes.forEach(botao => {
    
    botao.addEventListener('click', () => {

        botoes.forEach(b => b.classList.remove('ativa'));
        secoes.forEach(s => s.classList.remove('ativa'));


        //adiciona o ativa ao botao clicado :)
        botao.classList.add('ativa');

        const alvo = botao.id.replace('button-', '');
        document.getElementById(alvo).classList.add('ativa');


    
    });
});

botoes[0].click();