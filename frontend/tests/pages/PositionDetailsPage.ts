import { Locator, Page } from '@playwright/test';

export class PositionDetailsPage {
  readonly page: Page;
  readonly positionTitle: Locator;

  constructor(page: Page) {
    this.page = page;
    this.positionTitle = page.getByRole('heading', { level: 2 });
  }

  async navigate(positionId: number) {
    await this.page.goto(`/positions/${positionId}`);
  }

  getPhaseColumn(phaseName: string): Locator {
    return this.page.locator('.col-md-3').filter({
      has: this.page.locator('.card-header', { hasText: phaseName })
    });
  }

  getCandidateCardInPhase(candidateName: string, phaseName: string): Locator {
    const column = this.getPhaseColumn(phaseName);
    return column.locator('.card.mb-2').filter({
      has: this.page.locator('.card-title', { hasText: candidateName })
    });
  }

  async dragCandidate(candidateName: string, sourcePhase: string, destPhase: string) {
    const sourceCard = this.getCandidateCardInPhase(candidateName, sourcePhase);
    
    // Enfocar el elemento arrastrable para iniciar la interacción de teclado
    await sourceCard.focus();
    
    // Levantar el elemento
    await this.page.keyboard.press('Space');
    
    // Determinar la dirección y cantidad de columnas a mover
    const stages = ["Aplicación", "Entrevista Técnica", "Oferta"];
    const sourceIndex = stages.indexOf(sourcePhase);
    const destIndex = stages.indexOf(destPhase);
    const steps = destIndex - sourceIndex;
    
    if (steps > 0) {
      for (let i = 0; i < steps; i++) {
        // Usamos el delay nativo de Playwright para simular velocidad humana de teclado
        await this.page.keyboard.press('ArrowRight', { delay: 150 });
      }
    } else if (steps < 0) {
      for (let i = 0; i < Math.abs(steps); i++) {
        await this.page.keyboard.press('ArrowLeft', { delay: 150 });
      }
    }
    
    // Soltar el elemento
    await this.page.keyboard.press('Space');
  }
}
