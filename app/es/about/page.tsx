import type { Metadata } from "next";
import { LegalPage } from "@/app/legal-page";
import { communityWeight, matchSource, matchWeight } from "@/src/teamup-results";

export const metadata: Metadata = {
  title: "Acerca de Rivals Team-Ups y metodología de votación",
  description: "Conoce quién mantiene Rivals Team-Ups, cómo se recopilan los votos y cómo interpretar los resultados y análisis de Team-Ups.",
  alternates: { canonical: "/es/about", languages: { en: "/about", es: "/es/about" } },
};

export default function AboutPageEs() {
  return <LegalPage eyebrow="ACERCA DEL PROYECTO" title="Acerca de y metodología" updatedLabel="Última revisión: 9 de diciembre de 2026">
    <p>Rivals Team-Ups es un proyecto independiente de la comunidad de Marvel Rivals creado y mantenido por DeAngelo Robinson. Ayuda a comparar habilidades de Team-Up, observar cómo cambian las preferencias según el rango y la plataforma, y compartir experiencias de juego. El proyecto no está afiliado con Marvel ni NetEase Games.</p>
    <h2>Qué aporta este proyecto</h2>
    <p>Cada página de héroe compara dos Team-Ups, muestra puntuaciones por rango y plataforma y reúne una guía de creador con las opiniones de los jugadores.</p>
    <h2>Cómo funciona la votación</h2>
    <p>Cada héroe presenta dos opciones de Team-Up. El visitante elige una e indica su rango competitivo y plataforma. Los resultados se pueden filtrar por PC o consola, rango y período disponible. Se utiliza un identificador aleatorio del dispositivo para limitar la votación a una vez por héroe cada 24 horas. No se requiere una cuenta ni se recopila el nombre real del votante.</p>
    <h2>Cómo interpretar los resultados</h2>
    <p>Cuando hay datos de ambas fuentes para un héroe y un filtro, la puntuación combina un {communityWeight}% de la proporción de votos y un {matchWeight}% de la proporción de selecciones en partidas. Esta última se calcula con los recuentos de las dos opciones de la Temporada {matchSource.season} de <a href={matchSource.url}>Rivals Data</a>. Si solo hay una fuente, aporta toda la puntuación. Un guion indica que faltan datos de ambas fuentes.</p>
    <p>PC y consola se calculan por separado. El signo más incluye ese rango y los rangos superiores. Los datos de partidas se usan cuando las dos habilidades coinciden con el directorio actual y el rango está disponible. Rivals Data agrupa los roles de Deadpool. El filtro de 30 días limita los votos que se incluyen en la puntuación. La captura de partidas conserva su temporada y fecha originales.</p>
    <h2>Información y páginas de video</h2>
    <p>Los nombres y descripciones resumen la información de las habilidades dentro del juego. Cada página de héroe funciona como una página de video dedicada: primero presenta una guía destacada y luego los resultados en vivo, el desglose por rango y las opiniones de jugadores para ese héroe.</p>
    <h2>Estándares editoriales</h2>
    <p>Las puntuaciones representan las preferencias de voto y de selección en partidas. Las descripciones de habilidades resumen sus efectos en el juego y las opiniones provienen de los jugadores.</p>
    <p>Los videos de creadores complementan los votos, el análisis y los desgloses por rango del sitio; no los sustituyen. Ningún creador paga para recibir un veredicto favorable.</p>
    <h2>Actualizaciones y correcciones</h2>
    <p>La información se revisa cuando cambian las temporadas y los parches de equilibrio. La última revisión completa se realizó para la Temporada 11.5 el 9 de diciembre de 2026. Consulta el <a href="/season-11.5-team-up-changes">registro de cambios de Team-Ups de la Temporada 11.5</a> o escribe a <a href="mailto:neckbearddev@gmail.com">neckbearddev@gmail.com</a>.</p>
    <h2>Editor</h2>
    <p>DeAngelo Robinson es el desarrollador y editor de Rivals Team-Ups. Puedes conocer más sobre su trabajo en <a href="https://www.linkedin.com/in/deangelo-robinson/" target="_blank" rel="noreferrer">LinkedIn</a> o seguir las novedades en <a href="https://x.com/NeckBeardDev" target="_blank" rel="noreferrer">X</a>.</p>
  </LegalPage>;
}
