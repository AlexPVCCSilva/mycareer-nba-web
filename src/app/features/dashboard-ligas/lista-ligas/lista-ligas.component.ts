import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SupabaseService } from 'src/app/core/services/supabase.service';
import { AuthService } from 'src/app/core/services/auth.service';
import { HISTORICAL_ERAS_DATA } from 'src/app/core/constants/nba-historical-data';

@Component({
  selector: 'app-lista-ligas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './lista-ligas.component.html',
  styleUrls: ['./lista-ligas.component.scss']
})
export class ListaLigasComponent implements OnInit {
  nickname = '';
  userId = '';
  ligas: any[] = [];
  carregando = true;

  // Formulário de Entrar na Liga
  mostrarModalEntrar = false;
  codigoConvite = '';
  entrandoLiga = false;

  // Formulário de Nova Liga
  mostrarModalCriar = false;
  novaLiga = { nome: '', era: '', ano: '' };
  salvandoLiga = false;

  // UX Helpers (Cópia 1-click + Exclusão/Saída + Toasts)
  codigoCopiadoId: string | null = null;
  removendoLigaId: string | null = null;
  toasts: Array<{ id: number; mensagem: string; tipo: 'sucesso' | 'erro' | 'info' }> = [];
  private toastSeq = 0;

  constructor(
    private authService: AuthService,
    private supabaseService: SupabaseService,
    private router: Router
  ) {}

  async ngOnInit() {
    try {
      const user = await this.authService.getUsuarioAtual();
      if (!user) {
        this.router.navigate(['/login']);
        return;
      }
      this.nickname = user.user_metadata?.['nickname'] || 'Treinador';
      this.userId = user.id;
      this.ligas = await this.supabaseService.getMinhasLigas(this.userId);
    } catch (error) {
      console.error('Erro ao carregar ligas:', error);
      this.mostrarToast('Não foi possível carregar suas ligas.', 'erro');
    } finally {
      this.carregando = false;
    }
  }

  mostrarToast(mensagem: string, tipo: 'sucesso' | 'erro' | 'info' = 'info') {
    const id = ++this.toastSeq;
    this.toasts.push({ id, mensagem, tipo });
    setTimeout(() => this.fecharToast(id), 4000);
  }

  fecharToast(id: number) {
    this.toasts = this.toasts.filter(t => t.id !== id);
  }

  onEraChange(era: string) {
    this.novaLiga.era = era;
    switch (era) {
      case 'Magic vs Bird': this.novaLiga.ano = '1983-84'; break;
      case 'Jordan': this.novaLiga.ano = '1991-92'; break;
      case 'Kobe': this.novaLiga.ano = '2002-03'; break;
      case 'LeBron': this.novaLiga.ano = '2010-11'; break;
      case 'Curry': this.novaLiga.ano = '2016-17'; break;
      case 'Modern': {
        const anoAtual = new Date().getFullYear();
        this.novaLiga.ano = `${anoAtual}-${(anoAtual + 1).toString().slice(2)}`;
        break;
      }
    }
  }

  abrirModal() {
    this.mostrarModalCriar = true;
  }

  fecharModal() {
    this.mostrarModalCriar = false;
    this.novaLiga = { nome: '', era: '', ano: '' };
  }

  async criarNovaLiga() {
    if (!this.novaLiga.nome || !this.novaLiga.era || !this.novaLiga.ano) {
      this.mostrarToast('Preencha o nome, a era e o ano inicial do save.', 'info');
      return;
    }

    this.salvandoLiga = true;
    try {
      const historicoInicial = HISTORICAL_ERAS_DATA[this.novaLiga.era];

      const ligaCriada = await this.supabaseService.criarLiga(
        this.novaLiga.nome,
        this.novaLiga.era,
        this.novaLiga.ano,
        this.userId,
        historicoInicial
      );

      this.ligas.unshift(ligaCriada);
      this.fecharModal();
      this.mostrarToast(`Save "${ligaCriada.nome}" criado com sucesso!`, 'sucesso');
    } catch (error) {
      console.error('Falha ao criar liga:', error);
      this.mostrarToast('Erro ao criar a liga no banco de dados.', 'erro');
    } finally {
      this.salvandoLiga = false;
    }
  }

  async sair() {
    await this.authService.logout();
    this.router.navigate(['/login']);
  }

  acessarLiga(ligaId: string) {
    this.router.navigate(['/liga', ligaId]);
  }

  abrirModalEntrar() {
    this.mostrarModalEntrar = true;
  }

  fecharModalEntrar() {
    this.mostrarModalEntrar = false;
    this.codigoConvite = '';
  }

  async entrarLiga() {
    if (!this.codigoConvite.trim()) {
      this.mostrarToast('Digite um código de convite válido (ex: LIGA-XXXXXX).', 'info');
      return;
    }

    this.entrandoLiga = true;
    try {
      await this.supabaseService.entrarLigaComCodigo(this.codigoConvite, this.userId);
      this.fecharModalEntrar();

      this.carregando = true;
      this.ligas = await this.supabaseService.getMinhasLigas(this.userId);
      this.carregando = false;

      this.mostrarToast('Convite aceito! Bem-vindo à nova liga.', 'sucesso');
    } catch (error: any) {
      console.error('Falha no convite:', error);
      this.mostrarToast(error.message || 'Erro ao processar o código de convite.', 'erro');
    } finally {
      this.entrandoLiga = false;
    }
  }

  async copiarCodigoConvite(liga: any, event: Event) {
    event.stopPropagation();
    if (!liga?.codigo_convite) return;

    try {
      await navigator.clipboard.writeText(liga.codigo_convite);
      this.codigoCopiadoId = liga.id;
      this.mostrarToast(`Código ${liga.codigo_convite} copiado para a área de transferência!`, 'sucesso');
      setTimeout(() => {
        if (this.codigoCopiadoId === liga.id) {
          this.codigoCopiadoId = null;
        }
      }, 2200);
    } catch {
      this.mostrarToast(`Código da liga: ${liga.codigo_convite}`, 'info');
    }
  }

  async removerLiga(liga: any, event: Event) {
    event.stopPropagation();
    if (!liga?.id || this.removendoLigaId) return;

    const ehAdmin = !liga.admin_id || liga.admin_id === this.userId;
    const msgConfirmacao = ehAdmin
      ? `Deseja excluir permanentemente o save "${liga.nome}"? Esta ação não pode ser desfeita.`
      : `Deseja sair da liga compartilhada "${liga.nome}"?`;

    if (!window.confirm(msgConfirmacao)) return;

    this.removendoLigaId = liga.id;
    try {
      const resultado = await this.supabaseService.removerOuDeletarLiga(liga.id, this.userId, liga.admin_id);
      this.ligas = this.ligas.filter(item => item.id !== liga.id);
      this.mostrarToast(
        resultado === 'deletada'
          ? `Save "${liga.nome}" excluído com sucesso.`
          : `Você saiu da liga "${liga.nome}".`,
        'sucesso'
      );
    } catch (error: any) {
      console.error('Erro ao remover liga:', error);
      this.mostrarToast(error?.message || 'Não foi possível remover esta liga.', 'erro');
    } finally {
      this.removendoLigaId = null;
    }
  }

  trackByLigaId(index: number, item: any) {
    return item?.id || index;
  }
}
