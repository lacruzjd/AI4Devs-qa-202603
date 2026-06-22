import { createBdd } from 'playwright-bdd';
import { test } from './fixtures';
import { expect } from '@playwright/test';

const { Given, When, Then } = createBdd(test);

Given('el reclutador tiene una sesión activa', async () => {
  // Asume autenticación global configurada a través de auth.json o storageState
});

Given('el usuario está en la vista de detalles de la vacante con ID {int}', async ({ positionDetailsPage, page, requests, responses, consoleErrors }, id: number) => {
  // Interceptación de red para GET /positions/:id/interviewFlow
  await page.route(`**/positions/${id}/interviewFlow`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        interviewFlow: {
          positionName: "Desarrollador Senior",
          interviewFlow: {
            interviewSteps: [
              { id: 1, name: "Aplicación" },
              { id: 2, name: "Entrevista Técnica" },
              { id: 3, name: "Oferta" }
            ]
          }
        }
      })
    });
  });

  // Interceptación de red para GET /positions/:id/candidates
  await page.route(`**/positions/${id}/candidates`, async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify([
        {
          candidateId: 101,
          fullName: "Candidato Sintetico Uno",
          averageScore: 4.5,
          applicationId: 201,
          currentInterviewStep: "Aplicación"
        },
        {
          candidateId: 102,
          fullName: "Candidato Sintetico Dos",
          averageScore: 3.8,
          applicationId: 202,
          currentInterviewStep: "Entrevista Técnica"
        }
      ])
    });
  });

  // Navega usando el POM
  await positionDetailsPage.navigate(id);
});

Then('el título de la vacante {string} se muestra en el encabezado principal', async ({ positionDetailsPage }, title: string) => {
  const header = positionDetailsPage.positionTitle;
  await expect(header).toBeVisible();
  await expect(header).toHaveText(title);
});

Then('el tablero muestra las columnas de las fases:', async ({ positionDetailsPage }, dataTable) => {
  const hashes = dataTable.hashes();
  for (const row of hashes) {
    const column = positionDetailsPage.getPhaseColumn(row.fase);
    await expect(column).toBeVisible();
  }
});

Then('el candidato {string} aparece en la columna {string}', async ({ positionDetailsPage }, candidateName: string, phaseName: string) => {
  const card = positionDetailsPage.getCandidateCardInPhase(candidateName, phaseName);
  await expect(card).toBeVisible();
});

When('arrastra al candidato {string} desde la columna {string} a la columna {string}', async ({ positionDetailsPage }, candidateName: string, sourcePhase: string, destPhase: string) => {
  await positionDetailsPage.dragCandidate(candidateName, sourcePhase, destPhase);
});

Then('la tarjeta de {string} se visualiza en la columna {string}', async ({ positionDetailsPage }, candidateName: string, destPhase: string) => {
  const card = positionDetailsPage.getCandidateCardInPhase(candidateName, destPhase);
  await expect(card).toBeVisible();
});

Then('se actualiza la etapa del candidato en el servidor con ID de aplicación {int} y paso de destino {int}', async ({ requests }, appId: number, stepId: number) => {
  // Buscar el request PUT capturado en la lista acumulada
  const putRequest = requests.find(req => 
    req.method() === 'PUT' && req.url().includes('/candidates/')
  );
  
  expect(putRequest).toBeDefined();
  const payload = putRequest!.postDataJSON();
  expect(payload).toMatchObject({
    applicationId: appId,
    currentInterviewStep: stepId
  });
});

When('el servidor responde con error al actualizar la etapa del candidato {string}', async ({ page }, candidateName: string) => {
  // Simulamos un fallo (500) para peticiones PUT
  await page.route(url => url.href.includes('/candidates/'), async (route) => {
    await route.fulfill({
      status: 500,
      contentType: 'application/json',
      body: JSON.stringify({ message: "Internal Server Error" })
    });
  });
});

Then('se registra el error en la consola del sistema sin afectar la consistencia del servidor', async ({ page, consoleErrors }) => {
  // Esperar la respuesta 500 de forma asíncrona
  const response = await page.waitForResponse(res => 
    res.url().includes('/candidates/') && res.status() === 500
  );
  
  expect(response.status()).toBe(500);
  expect(consoleErrors.length).toBeGreaterThan(0);
});
