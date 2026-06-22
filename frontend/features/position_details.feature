Feature: Gestión de Vacante en Tablero Kanban

  Background:
    Given el reclutador tiene una sesión activa

  Scenario: Carga inicial del tablero
    Given el usuario está en la vista de detalles de la vacante con ID 10
    Then el título de la vacante "Desarrollador Senior" se muestra en el encabezado principal
    And el tablero muestra las columnas de las fases:
      | fase               |
      | Aplicación         |
      | Entrevista Técnica |
      | Oferta             |
    And el candidato "Candidato Sintetico Uno" aparece en la columna "Aplicación"
    And el candidato "Candidato Sintetico Dos" aparece en la columna "Entrevista Técnica"

  Scenario Outline: Cambio de fase vía drag & drop exitoso
    Given el usuario está en la vista de detalles de la vacante con ID 10
    When arrastra al candidato "<candidato>" desde la columna "<fase_origen>" a la columna "<fase_destino>"
    Then la tarjeta de "<candidato>" se visualiza en la columna "<fase_destino>"
    And se actualiza la etapa del candidato en el servidor con ID de aplicación <app_id> y paso de destino <step_id>

    Examples:
      | candidato               | fase_origen        | fase_destino       | app_id | step_id |
      | Candidato Sintetico Uno | Aplicación         | Entrevista Técnica | 201    | 2       |
      | Candidato Sintetico Dos | Entrevista Técnica | Oferta             | 202    | 3       |

  Scenario: Intento fallido de actualización en servidor al mover candidato
    Given el usuario está en la vista de detalles de la vacante con ID 10
    When el servidor responde con error al actualizar la etapa del candidato "Candidato Sintetico Uno"
    And arrastra al candidato "Candidato Sintetico Uno" desde la columna "Aplicación" a la columna "Entrevista Técnica"
    Then se registra el error en la consola del sistema sin afectar la consistencia del servidor
