import Link from 'next/link'
import styles from './about.module.css'

export const metadata = {
  title: 'Om oss — Rulletekst',
  description:
    'Rulletekst er for filmelskere som vil se nøyere, dele ulike perspektiver og fortsette praten etter visningen.',
}

const reasons = [
  {
    number: '01',
    title: 'Detaljene fortjener plass',
    text: 'Et blikk som varer litt for lenge. En lyd i bakgrunnen. En replikk som får en ny betydning etterpå. Vi liker å stoppe ved de små valgene som gjør en film større enn handlingen alene.',
  },
  {
    number: '02',
    title: 'Uenighet gjør filmen rikere',
    text: 'To personer kan se den samme scenen og ta med seg helt forskjellige ting. Vi er ikke ute etter én fasit, men etter gode grunner, nysgjerrige spørsmål og plass til flere lesninger.',
  },
  {
    number: '03',
    title: 'Samtalen hører med',
    text: 'For oss slutter ikke filmopplevelsen når rulleteksten begynner. Den fortsetter på vei hjem, rundt bordet og i møtet med andres tanker — også når vi fortsatt ikke er enige.',
  },
]

const conversation = [
  {
    name: 'Maja',
    role: 'Ser humoren som en beskyttelse',
    text: 'Jeg ler av de tørre replikkene, men latteren sitter aldri helt trygt. Det er som om humoren gir karakterene et lite skjold mot alt det vonde de ikke klarer å si rett ut.',
  },
  {
    name: 'Jonas',
    role: 'Leser byen som mer enn kulisse',
    text: 'For meg gjør Brugge mye av jobben. Den vakre, nesten eventyrlige byen står i kontrast til hvor fastlåste personene er. Jo mer idyllisk det ser ut, desto tydeligere merker jeg uroen under overflaten.',
  },
  {
    name: 'Aisha',
    role: 'Følger filmens moralske spørsmål',
    text: 'Jeg ble mest opptatt av hvordan filmen lar oss forstå en person uten å frikjenne ham. Det er en vanskelig balanse — og nettopp derfor begynte jeg å diskutere den lenge etter visningen.',
  },
  {
    name: 'Emil',
    role: 'Lytter etter skiftene i tonen',
    text: 'Jeg synes den brå blandingen av komedie og alvor er det mest spennende. Noen ganger treffer den perfekt, andre ganger gjør den meg usikker. Men den usikkerheten er også noe jeg vil snakke om.',
  },
]

export default function AboutPage() {
  return (
    <article className={styles.about}>
      <header className={styles.intro}>
        <p className={styles.eyebrow}>Om Rulletekst</p>
        <h1 className={styles.title}>Filmen slutter. Samtalen fortsetter.</h1>
        <p className={styles.lead}>
          Rulletekst er for deg som ikke bare elsker å se film, men også å snakke om den — og grave
          fram detaljene som nesten ingen andre la merke til.
        </p>
        <div className={styles.introText}>
          <p>
            Vi er en studentdrevet filmklubb med plass til både store favoritter, rare sidespor og
            filmer vi ennå ikke helt vet hva vi synes om. Vi ser med åpne øyne og møtes med et
            enkelt utgangspunkt: Film blir ofte enda bedre når vi deler opplevelsen.
          </p>
          <p>
            Her skriver vi anmeldelser, deler tanker og inviterer til visninger. Noen ganger er vi
            enige. Ofte er vi det ikke. Det viktigste er at vi er nysgjerrige på hvorfor en scene
            traff én av oss, mens en annen så noe helt annet.
          </p>
        </div>
      </header>

      <section className={styles.section} aria-labelledby="why-film">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>Vår lille filmfilosofi</p>
          <h2 id="why-film" className={styles.heading}>
            Hvorfor er det så interessant?
          </h2>
          <p className={styles.sectionLead}>
            Fordi en film ikke er ferdig med oss når lyset kommer på. Vi tar med oss spørsmål,
            følelser og små observasjoner — og oppdager nye ting når vi deler dem.
          </p>
        </div>
        <div className={styles.reasonGrid}>
          {reasons.map((reason) => (
            <article className={styles.reasonCard} key={reason.number}>
              <span className={styles.reasonNumber}>{reason.number}</span>
              <h3>{reason.title}</h3>
              <p>{reason.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.section} aria-labelledby="conversation-title">
        <div className={styles.sectionHeading}>
          <p className={styles.eyebrow}>Ulike blikk, samme film</p>
          <h2 id="conversation-title" className={styles.heading}>
            Én visning. Fire lesninger.
          </h2>
          <p className={styles.sectionLead}>
            Tenk deg praten etter en visning av <em>In Bruges</em>. Ingen av oss trenger å ha den
            endelige tolkningen for at praten skal være verdt å ta.
          </p>
        </div>
        <div className={styles.chat} role="group" aria-label="En samtale mellom fire filmkritikere">
          <div className={styles.chatHeader}>
            <span className={styles.chatIndicator} aria-hidden="true" />
            <p>Etter visningen · In Bruges</p>
            <span>4 perspektiver</span>
          </div>
          <ol className={styles.messageList}>
            {conversation.map((message, index) => (
              <li
                className={`${styles.message} ${index % 2 === 0 ? styles.messageLeft : styles.messageRight}`}
                key={message.name}
              >
                <div className={styles.messageMeta}>
                  <span className={styles.messageName}>{message.name}</span>
                  <span>{message.role}</span>
                </div>
                <p>{message.text}</p>
              </li>
            ))}
          </ol>
          <p className={styles.chatNote}>
            Det er ikke en konkurranse om å ha rett. Det er en invitasjon til å se filmen én gang
            til — gjennom andres øyne.
          </p>
        </div>
      </section>

      <section className={styles.closing}>
        <p className={styles.eyebrow}>Bli med i samtalen</p>
        <h2>Hva la du merke til?</h2>
        <p>
          Les hva vi har skrevet, kom på en visning, eller ta med din egen tolkning. Det finnes
          alltid plass til ett blikk til.
        </p>
        <Link className={styles.cta} href="/reviews">
          Les anmeldelser <span aria-hidden="true">→</span>
        </Link>
      </section>
    </article>
  )
}
