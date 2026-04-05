import { Maratona } from '../models/Maratona.js';
import { TrailRunning } from '../models/TrailRunning.js';
import { renderizarTabela, abrirFormulario, fecharFormulario, preencherFormulario, obterDadosFormulario, mostrarMensagem } from '../views/competicoesView.js';

let competicoes = [];
let proximoId = 1;
let modoEdicao = false;
let idEmEdicao = null;
let carregado = false;

function salvar() {
    if (!competicoes) {
        console.error('Erro ao salvar competições: lista não existe');
        return;
    }
    
    let competicoesParaSalvar = [];
    let i = 0;
    
    while (i < competicoes.length) {
        let c = competicoes[i];
        let tipo = 'trail';
        
        if (c instanceof Maratona) {
            tipo = 'maratona';
        }
        
        let obj = {
            id: c.id,
            nome: c.nome,
            data: c.data,
            local: c.local,
            distancia: c.distancia,
            atletas: c.atletas,
            tipo: tipo
        };
        
        competicoesParaSalvar.push(obj);
        i = i + 1;
    }
    
    let dados = JSON.stringify(competicoesParaSalvar);
    
    if (dados) {
        localStorage.setItem('competicoes', dados);
        localStorage.setItem('competicoesId', proximoId.toString());
    } else {
        console.error('Erro ao salvar competições: não foi possível converter dados');
    }
}

function carregar() {
    if (carregado) {
        return;
    }
    
    let dados = localStorage.getItem('competicoes');
    
    if (dados) {
        let competicoesCarregadas = JSON.parse(dados);
        
        if (competicoesCarregadas) {
            competicoes = [];
            
            let i = 0;
            while (i < competicoesCarregadas.length) {
                let c = competicoesCarregadas[i];
                let comp = null;
                
                if (c.tipo === 'maratona') {
                    comp = new Maratona(c.id, c.nome, c.data, c.local, c.distancia);
                } else {
                    comp = new TrailRunning(c.id, c.nome, c.data, c.local, c.distancia);
                }
                
                let j = 0;
                while (j < c.atletas.length) {
                    comp.adicionarAtleta(c.atletas[j]);
                    j = j + 1;
                }
                
                competicoes.push(comp);
                i = i + 1;
            }
            
            let id = localStorage.getItem('competicoesId');
            if (id) {
                proximoId = parseInt(id);
            } else {
                proximoId = 1;
            }
            
            carregado = true;
            console.log('✓ Competições carregadas do localStorage:', competicoes.length);
        } else {
            console.error('Erro ao carregar competições: dados inválidos');
        }
    }
}

export function inicializar() {
    carregar();
    
    if (competicoes.length === 0) {
        carregarExemplos();
    }
    
    configurarEventos();
    renderizarTabela(competicoes);
}

function configurarEventos() {
    let btnNova = document.getElementById('btnNovaCompeticao');
    if (btnNova) {
        btnNova.addEventListener('click', function() {
            modoEdicao = false;
            idEmEdicao = null;
            abrirFormulario('criar');
        });
    }

    let btnCancelar = document.getElementById('btnCancelar');
    if (btnCancelar) {
        btnCancelar.addEventListener('click', function() {
            fecharFormulario();
        });
    }

    let form = document.getElementById('formCompeticao');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            let dados = obterDadosFormulario();

            if (modoEdicao) {
                let comp = null;
                let i = 0;
                
                while (i < competicoes.length) {
                    if (competicoes[i].id === idEmEdicao) {
                        comp = competicoes[i];
                        break;
                    }
                    i++;
                }
                
                if (comp) {
                    comp.nome = dados.nome;
                    comp.data = dados.data;
                    comp.local = dados.local;
                    comp.distancia = dados.distancia;
                    salvar();
                    mostrarMensagem('Competição atualizada!');
                }
            } else {
                // Verificar se já existe competição com esse nome
                let nomeJaExiste = false;
                let i = 0;
                
                while (i < competicoes.length) {
                    if (competicoes[i].nome === dados.nome) {
                        nomeJaExiste = true;
                        break;
                    }
                    i = i + 1;
                }
                
                if (nomeJaExiste) {
                    mostrarMensagem('Já existe uma competição com esse nome!');
                    return;
                }
                
                let comp = null;
                
                if (dados.tipo === 'maratona') {
                    comp = new Maratona(proximoId, dados.nome, dados.data, dados.local, dados.distancia);
                } else {
                    comp = new TrailRunning(proximoId, dados.nome, dados.data, dados.local, dados.distancia);
                }
                
                competicoes.push(comp);
                proximoId = proximoId + 1;
                salvar();
                mostrarMensagem('Competição cadastrada!');
            }
            
            fecharFormulario();
            filtrar();
        });
    }

    let campoBusca = document.getElementById('campoBusca');
    if (campoBusca) {
        campoBusca.addEventListener('input', function() {
            filtrar();
        });
    }
    
    let filtroTipo = document.getElementById('filtroTipo');
    if (filtroTipo) {
        filtroTipo.addEventListener('change', function() {
            filtrar();
        });
    }

    let tabelaCorpo = document.getElementById('corpoTabelaCompeticoes');
    if (tabelaCorpo) {
        tabelaCorpo.addEventListener('click', function(e) {
            let btn = e.target.closest('button');
            
            if (!btn) {
                return;
            }

            let id = parseInt(btn.dataset.id);
            
            if (btn.dataset.action === 'editar') {
                let comp = null;
                let i = 0;
                
                while (i < competicoes.length) {
                    if (competicoes[i].id === id) {
                        comp = competicoes[i];
                        break;
                    }
                    i = i + 1;
                }
                
                if (comp) {
                    modoEdicao = true;
                    idEmEdicao = id;
                    abrirFormulario('editar');
                    
                    let tipo = 'trail';
                    if (comp instanceof Maratona) {
                        tipo = 'maratona';
                    }
                    
                    preencherFormulario(comp, tipo);
                }
            } else if (btn.dataset.action === 'excluir') {
                let confirma = confirm('Excluir competição?');
                
                if (confirma) {
                    let novasCompeticoes = [];
                    let i = 0;
                    
                    while (i < competicoes.length) {
                        if (competicoes[i].id !== id) {
                            novasCompeticoes.push(competicoes[i]);
                        }
                        i = i + 1;
                    }
                    
                    competicoes = novasCompeticoes;
                    salvar();
                    mostrarMensagem('Competição excluída!');
                    filtrar();
                }
            }
        });
    }
}

function filtrar() {
    let filtroTipoEl = document.getElementById('filtroTipo');
    let campoBuscaEl = document.getElementById('campoBusca');
    
    let tipo = 'todas';
    if (filtroTipoEl) {
        tipo = filtroTipoEl.value;
    }
    
    let busca = '';
    if (campoBuscaEl) {
        busca = campoBuscaEl.value.toLowerCase().trim();
    }

    let filtradas = [];
    let i = 0;
    
    while (i < competicoes.length) {
        let c = competicoes[i];
        let incluir = false;
        
        if (tipo === 'todas') {
            incluir = true;
        } else if (tipo === 'maratona' && c instanceof Maratona) {
            incluir = true;
        } else if (tipo === 'trail' && !(c instanceof Maratona)) {
            incluir = true;
        }
        
        if (incluir && busca) {
            let nomeContem = c.nome.toLowerCase().includes(busca);
            let localContem = c.local.toLowerCase().includes(busca);
            
            if (!nomeContem && !localContem) {
                incluir = false;
            }
        }
        
        if (incluir) {
            filtradas.push(c);
        }
        
        i = i + 1;
    }

    renderizarTabela(filtradas);
}

function carregarExemplos() {
    let exemplo1 = new Maratona(proximoId, 'Maratona SP', '2024-06-15', 'São Paulo', 42);
    competicoes.push(exemplo1);
    proximoId = proximoId + 1;
    
    let exemplo2 = new TrailRunning(proximoId, 'Trail Mantiqueira', '2024-07-20', 'Campos do Jordão', 21);
    competicoes.push(exemplo2);
    proximoId = proximoId + 1;
    
    let exemplo3 = new Maratona(proximoId, 'Maratona RJ', '2024-08-10', 'Rio de Janeiro', 42);
    competicoes.push(exemplo3);
    proximoId = proximoId + 1;
    
    salvar();
}

export function buscarPorId(id) {
    carregar();
    
    let i = 0;
    while (i < competicoes.length) {
        if (competicoes[i].id === id) {
            return competicoes[i];
        }
        i = i + 1;
    }
    
    return null;
}

export function listar() {
    carregar();
    console.log('listar() chamado - retornando', competicoes.length, 'competições');
    return competicoes;
}

export function contarTotal() {
    carregar();
    return competicoes.length;
}

export function adicionarAtletaCompeticao(idCompeticao, idAtleta) {
    carregar();
    let comp = buscarPorId(idCompeticao);
    
    if (!comp) {
        return { sucesso: false, mensagem: 'Competição não encontrada!' };
    }
    
    comp.adicionarAtleta(idAtleta);
    salvar();
    return { sucesso: true };
}

export function carregarDadosExemplo() {
    carregar();
    
    if (competicoes.length === 0) {
        carregarExemplos();
    }
}