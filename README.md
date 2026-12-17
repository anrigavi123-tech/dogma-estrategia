# Estrategia comercial de Dogma y De La Sierra Vet

App estática de investigación, ofertas y seguimiento de sesiones. Se sirve desde la rama principal mediante GitHub Pages. Los enlaces a redes y fuentes están en `referentes.js`. Los valores de conversión se calculan con la tasa fechada del mismo archivo.

## Actualizar el historial compartido

1. En [Sesiones](https://anrigavi123-tech.github.io/dogma-estrategia/#sesiones), crea o edita un borrador. Completa la fecha, las decisiones, las tareas y los responsables.
2. Exporta los borradores y revisa qué acuerdos pueden publicarse. La exportación contiene solo los borradores de este navegador. Usa identificadores existentes para corregir una sesión y nuevos para agregarla.
3. En [sesiones.json](https://github.com/anrigavi123-tech/dogma-estrategia/blob/main/sesiones.json), conserva las entradas anteriores e incorpora o actualiza las aprobadas. Tras guardar el cambio o fusionar el pull request, espera el despliegue de Pages.
4. Verifica la sesión en una ventana privada. Así ves el historial público que aparece sin los borradores de tu navegador.

GitHub Pages es público. Conserva transcripciones, datos de tutores, información interna y acuerdos de compensación en sus fuentes privadas. Guarda una copia local del archivo de datos cuando cambies de equipo o navegador.

## Formato de una sesión

```json
{
  "id": "sesion-2027-01-18",
  "date": "2027-01-18",
  "title": "Revisión de lanzamiento",
  "status": "Realizada",
  "decisions": ["Acuerdo compartible aprobado para la bitácora"],
  "tasks": [
    { "title": "Revisar inscripciones", "owner": "Responsable acordado", "due": "2027-01-21", "status": "Pendiente" }
  ]
}
```

Estados de sesión disponibles: Por acordar, Programada y Realizada. Estados de tareas: Pendiente, En curso y Hecha. Las fechas tienen formato AAAA-MM-DD.
