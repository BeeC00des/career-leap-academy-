import { useEffect } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import Logo from '../components/Logo.jsx';
import Icon from '../components/Icon.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import { APP_ENABLED } from '../config.js';
import { AUTHORITY, COMPANY, PROCESSING, LEGAL_PAGES, isReachable } from '../data/legal.js';

// Short, plain-language policies. Every statement must match what is actually deployed:
// update this file whenever hosting, forms, email, analytics or cookies change.

function LegalLayout({ path, title, subtitle, updated, actions, lang, children }) {
  const page = LEGAL_PAGES.find((p) => p.path === path);
  const missing = page.missing();
  useEffect(() => { document.title = `${title} — CareerLeap`; window.scrollTo(0, 0); }, [title]);
  if (!isReachable(page)) return <Navigate to="/" replace />;
  return (
    <>
      <header className="nav scrolled">
        <div className="container nav-inner">
          <Logo />
          <div className="nav-cta legal-nav">
            <Link to="/" className="nav-login"><Icon name="arrowLeft" size={16} /> Back to website</Link>
            <Link to="/waitlist?source=legal" className="btn btn-primary btn-sm">Join the Waitlist</Link>
          </div>
        </div>
      </header>
      <main className="legal">
        <div className="container legal-inner" lang={lang}>
          {missing.length > 0 && (
            <div className="alert alert-info show legal-draft" role="status">
              <Icon name="info" />
              <div><strong>Draft — not published.</strong> Shown only in local development until these are filled in <code>client/src/data/legal.js</code>: {missing.join(', ')}.</div>
            </div>
          )}
          <div className="legal-head">
            <div>
              <h1>{title}</h1>
              {subtitle && <p className="legal-sub">{subtitle}</p>}
            </div>
            {actions}
          </div>
          {updated && <p className="legal-updated">{updated}</p>}
          {children}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}

const Missing = ({ children }) => <mark className="legal-missing">[{children}]</mark>;
const val = (v, label) => (v && (!Array.isArray(v) || v.length) ? v : <Missing>{label}</Missing>);
const lines = (arr, label) => (arr.length ? arr.map((l) => <span key={l}>{l}<br /></span>) : <Missing>{label}</Missing>);

// Datenschutzerklärung (German, legally primary) with an English translation. Both must say the same
// thing and match what is actually deployed — update both when hosting, forms, email or cookies change.
const Controller = () => (
  <p>
    {COMPANY.name}<br />
    {COMPANY.representatives.map((r) => <span key={r}>{r}<br /></span>)}
    {lines(COMPANY.address, 'address')}
    E-Mail: <a className="link" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a><br />
    Website: <a className="link" href={COMPANY.website}>{COMPANY.website.replace('https://', '')}</a>
  </p>
);
const Authority = () => (
  <p>
    {AUTHORITY.name}<br />
    {AUTHORITY.address.map((l) => <span key={l}>{l}<br /></span>)}
    <a className="link" href={AUTHORITY.website} target="_blank" rel="noreferrer">{AUTHORITY.website.replace('https://', '')}</a>
  </p>
);
const Mail = () => <a className="link" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>;

function PrivacyDE() {
  return (
    <>
      <p className="legal-intro">Der Schutz Ihrer persönlichen Daten ist uns ein besonderes Anliegen. Wir verarbeiten Ihre personenbezogenen Daten ausschließlich im Einklang mit der Datenschutz-Grundverordnung (DSGVO), dem Bundesdatenschutzgesetz (BDSG) und dem Telekommunikation-Digitale-Dienste-Datenschutz-Gesetz (TDDDG). Mit dieser Datenschutzerklärung informieren wir Sie über Art, Umfang und Zweck der Verarbeitung personenbezogener Daten auf dieser Website.</p>

      <section>
        <h2>1. Verantwortlicher</h2>
        <p>Verantwortlich für die Datenverarbeitung auf dieser Website ist:</p>
        <Controller />
        {COMPANY.dpo && <p>Datenschutzbeauftragte/r: {COMPANY.dpo}</p>}
      </section>

      <section>
        <h2>2. Hosting und Server-Logfiles</h2>
        <p>Diese Website wird bei <strong>Vercel Inc.</strong> (USA) gehostet. Die Formulare werden über einen Server von <strong>Render Services, Inc.</strong> in Frankfurt am Main (EU) verarbeitet, der über <strong>Cloudflare, Inc.</strong> (USA) erreichbar ist. Beim Aufruf unserer Website erfassen diese Anbieter automatisch Informationen in Server-Logfiles:</p>
        <ul>
          <li>IP-Adresse des Besuchers</li>
          <li>Datum und Uhrzeit der Anfrage</li>
          <li>aufgerufene Seite</li>
          <li>Browsertyp und -version sowie Betriebssystem</li>
          <li>Referrer-URL, soweit vom Browser übermittelt</li>
        </ul>
        <p>Die Verarbeitung erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO. Unser berechtigtes Interesse liegt in der technisch fehlerfreien Darstellung und der Sicherheit unserer Website. Die Logfiles werden von den Anbietern nach kurzer Zeit automatisch gelöscht.</p>
      </section>

      <section id="cookies">
        <h2>3. Cookies</h2>
        <p>Diese Website verwendet <strong>keine Cookies</strong> und speichert oder liest keine Informationen auf Ihrem Endgerät (§ 25 TDDDG) – auch keinen Local Storage. Deshalb gibt es kein Cookie-Banner. Schriftarten werden von unserem eigenen Server geladen; Ihr Browser baut keine Verbindung zu Google oder anderen Schriftanbietern auf.</p>
        {APP_ENABLED && (
          <p>Nur wenn Sie sich im Teilnehmerbereich anmelden, wird ein technisch notwendiges Cookie gesetzt (§ 25 Abs. 2 Nr. 2 TDDDG): <code>cl_token</code> hält Sie bis zu 7 Tage angemeldet und wird beim Abmelden gelöscht.</p>
        )}
      </section>

      <section>
        <h2>4. Webanalyse (Analytics)</h2>
        <p>Wir setzen <strong>keine</strong> Webanalyse- oder Tracking-Tools ein und erstellen keine Nutzungsprofile. Sollte sich das ändern, holen wir vorher Ihre Einwilligung ein (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG) und passen diese Erklärung an.</p>
      </section>

      <section>
        <h2>5. Warteliste und Info-Session-Anfrage</h2>
        <p>Wenn Sie sich auf unsere Warteliste eintragen oder eine Info-Session anfragen, verarbeiten wir:</p>
        <ul>
          <li>Name und E-Mail-Adresse</li>
          <li>den Career Track, der Sie interessiert</li>
          <li>freiwillig: was Sie am besten beschreibt (z. B. Studium, Berufswechsel) und Ihre Frage</li>
          <li>den Zeitpunkt Ihrer Einwilligung und über welchen Button Sie gekommen sind</li>
        </ul>
        <p>Zweck ist, Sie über den Start der Bewerbungsphase zu informieren und Info-Sessions zu organisieren. Rechtsgrundlage ist Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO) und bei Info-Session-Anfragen die Durchführung vorvertraglicher Maßnahmen (Art. 6 Abs. 1 lit. b DSGVO).</p>
        <p>Um zu prüfen, ob eine E-Mail-Adresse E-Mails empfangen kann, fragen wir die Domain im öffentlichen DNS ab (nur die Domain). Zum Schutz vor Missbrauch wird Ihre IP-Adresse 15 Minuten im Arbeitsspeicher des Servers vorgehalten (Art. 6 Abs. 1 lit. f DSGVO).</p>
        <p>Die Angabe Ihrer Daten ist freiwillig. Ohne Name, E-Mail-Adresse und Einwilligung können wir Sie jedoch nicht auf die Warteliste setzen oder kontaktieren.</p>
      </section>

      <section>
        <h2>6. Kontakt per E-Mail</h2>
        <p>Wenn Sie uns per E-Mail kontaktieren, verarbeiten wir Ihre Angaben zur Bearbeitung Ihrer Anfrage (Art. 6 Abs. 1 lit. b bzw. f DSGVO). Unsere Postfächer werden von {PROCESSING.teamEmailProvider} bereitgestellt.</p>
      </section>

      <section>
        <h2>7. Weitergabe von Daten und Empfänger</h2>
        <p>Eine Weitergabe Ihrer personenbezogenen Daten an Dritte erfolgt grundsätzlich nicht, außer wenn Sie ausdrücklich eingewilligt haben, wenn dies zur Vertragserfüllung erforderlich ist oder wenn wir gesetzlich dazu verpflichtet sind.</p>
        <p>Für den Betrieb setzen wir folgende Auftragsverarbeiter ein (Art. 28 DSGVO):</p>
        <ul>
          <li>Vercel Inc., Render Services, Inc. und Cloudflare, Inc. – Hosting und Auslieferung der Website</li>
          <li>MongoDB, Inc. (MongoDB Atlas) – Speicherung der Formulardaten</li>
          <li>Google Ireland Ltd. / Google LLC – Benachrichtigung unseres Teams per E-Mail über jede Anfrage (die Daten werden dabei nicht bei Google gespeichert, außer in den E-Mails)</li>
          <li>Namecheap, Inc. – E-Mail-Postfach und Domain</li>
        </ul>
        <p>Diese Anbieter haben ihren Sitz in den USA oder übermitteln Daten dorthin. Die Übermittlung erfolgt auf Grundlage des EU-US Data Privacy Framework (Art. 45 DSGVO) bzw. der EU-Standardvertragsklauseln (Art. 46 Abs. 2 lit. c DSGVO).</p>
      </section>

      <section>
        <h2>8. Speicherdauer</h2>
        <p>Personenbezogene Daten werden nur so lange gespeichert, wie dies zur Erfüllung der jeweiligen Zwecke erforderlich ist. Sobald der Zweck entfällt oder Sie Ihre Einwilligung widerrufen, werden die Daten gelöscht, sofern keine gesetzlichen Aufbewahrungspflichten bestehen.</p>
      </section>

      <section>
        <h2>9. Ihre Rechte</h2>
        <p>Sie haben im Rahmen der DSGVO folgende Rechte: Auskunft (Art. 15), Berichtigung (Art. 16), Löschung (Art. 17), Einschränkung der Verarbeitung (Art. 18), Datenübertragbarkeit (Art. 20) und Widerspruch (Art. 21). Eine erteilte Einwilligung können Sie jederzeit mit Wirkung für die Zukunft widerrufen (Art. 7 Abs. 3 DSGVO). Zur Ausübung Ihrer Rechte genügt eine E-Mail an <Mail />.</p>
        <div className="legal-box">
          <strong>Widerspruchsrecht (Art. 21 DSGVO)</strong>
          <p>Soweit wir Daten auf Grundlage berechtigter Interessen (Art. 6 Abs. 1 lit. f DSGVO) verarbeiten, können Sie aus Gründen, die sich aus Ihrer besonderen Situation ergeben, jederzeit widersprechen. Wir verarbeiten die Daten dann nicht mehr, es sei denn, wir können zwingende schutzwürdige Gründe nachweisen oder die Verarbeitung dient der Geltendmachung, Ausübung oder Verteidigung von Rechtsansprüchen.</p>
        </div>
      </section>

      <section>
        <h2>10. Beschwerderecht bei der Aufsichtsbehörde</h2>
        <p>Sie haben das Recht, sich bei einer Datenschutz-Aufsichtsbehörde zu beschweren (Art. 77 DSGVO). Für uns zuständig ist:</p>
        <Authority />
      </section>

      <section>
        <h2>11. Datensicherheit</h2>
        <p>Wir verwenden geeignete technische und organisatorische Maßnahmen, um Ihre personenbezogenen Daten gegen Verlust, Missbrauch oder unbefugten Zugriff zu schützen. Unsere Website nutzt eine verschlüsselte Verbindung (HTTPS), um Daten sicher zu übertragen.</p>
      </section>

      <section>
        <h2>12. Automatisierte Entscheidungen und Änderungen</h2>
        <p>Eine automatisierte Entscheidungsfindung einschließlich Profiling (Art. 22 DSGVO) findet nicht statt. Wir passen diese Datenschutzerklärung an, wenn sich unsere Website oder Dienste ändern; es gilt die jeweils hier veröffentlichte Fassung.</p>
      </section>
    </>
  );
}

function PrivacyEN() {
  return (
    <>
      <p className="legal-intro">Protecting your personal data matters to us. We process personal data only in line with the EU General Data Protection Regulation (GDPR), the German Federal Data Protection Act (BDSG) and the German Telecommunications Digital Services Data Protection Act (TDDDG). This policy explains what personal data we process on this website, how and why. The German version is the legally binding one.</p>

      <section>
        <h2>1. Controller</h2>
        <p>The controller responsible for data processing on this website is:</p>
        <Controller />
        {COMPANY.dpo && <p>Data protection officer: {COMPANY.dpo}</p>}
      </section>

      <section>
        <h2>2. Hosting and server logs</h2>
        <p>This website is hosted by <strong>Vercel Inc.</strong> (USA). The forms are processed on a server of <strong>Render Services, Inc.</strong> in Frankfurt (EU), reached through <strong>Cloudflare, Inc.</strong> (USA). When you open the website, these providers automatically record in server logs:</p>
        <ul>
          <li>the visitor's IP address</li>
          <li>date and time of the request</li>
          <li>the page requested</li>
          <li>browser type and version, and operating system</li>
          <li>the referrer URL, if your browser sends it</li>
        </ul>
        <p>Legal basis: Art. 6(1)(f) GDPR. Our legitimate interest is a working and secure website. The providers delete these logs automatically after a short period.</p>
      </section>

      <section id="cookies">
        <h2>3. Cookies</h2>
        <p>This website uses <strong>no cookies</strong> and does not store or read any information on your device (§ 25 TDDDG), including local storage. That is why there is no cookie banner. Fonts are served from our own server, so your browser does not connect to Google or other font services.</p>
        {APP_ENABLED && (
          <p>Only if you log in to the participant area is one strictly necessary cookie set (§ 25(2) no. 2 TDDDG): <code>cl_token</code> keeps you signed in for up to 7 days and is removed when you log out.</p>
        )}
      </section>

      <section>
        <h2>4. Web analytics</h2>
        <p>We use <strong>no</strong> analytics or tracking tools and create no user profiles. If this changes, we will ask for your consent first (Art. 6(1)(a) GDPR, § 25(1) TDDDG) and update this policy.</p>
      </section>

      <section>
        <h2>5. Waitlist and Info Session requests</h2>
        <p>When you join the waitlist or request an Info Session, we process:</p>
        <ul>
          <li>your name and email address</li>
          <li>the Career Track you are interested in</li>
          <li>optionally: what best describes you (e.g. student, career changer) and your question</li>
          <li>when you gave consent and which button you came from</li>
        </ul>
        <p>We use this to tell you when applications open and to arrange Info Sessions. Legal basis: your consent (Art. 6(1)(a) GDPR) and, for Info Session requests, steps before a possible contract (Art. 6(1)(b) GDPR).</p>
        <p>To check that an email address can receive mail, we look up its domain in public DNS (only the domain). To prevent abuse, your IP address is kept in server memory for 15 minutes (Art. 6(1)(f) GDPR).</p>
        <p>Giving us your data is voluntary, but without your name, email and consent we cannot add you to the waitlist or contact you.</p>
      </section>

      <section>
        <h2>6. Contacting us by email</h2>
        <p>If you email us, we process your details to answer your request (Art. 6(1)(b) or (f) GDPR). Our mailboxes are provided by {PROCESSING.teamEmailProvider}.</p>
      </section>

      <section>
        <h2>7. Sharing and recipients</h2>
        <p>We do not share your personal data with third parties, except where you have explicitly consented, where it is needed to perform a contract, or where we are legally required to.</p>
        <p>We use these processors to run the website (Art. 28 GDPR):</p>
        <ul>
          <li>Vercel Inc., Render Services, Inc. and Cloudflare, Inc. – hosting and delivery of the website</li>
          <li>MongoDB, Inc. (MongoDB Atlas) – storage of form submissions</li>
          <li>Google Ireland Ltd. / Google LLC – notifying our team by email about each request (nothing is stored at Google apart from the emails)</li>
          <li>Namecheap, Inc. – email mailbox and domain</li>
        </ul>
        <p>These providers are based in the USA or transfer data there. Transfers are based on the EU–U.S. Data Privacy Framework (Art. 45 GDPR) or the EU Standard Contractual Clauses (Art. 46(2)(c) GDPR).</p>
      </section>

      <section>
        <h2>8. How long we keep data</h2>
        <p>We keep personal data only as long as needed for the purpose it was collected for. Once that purpose no longer applies or you withdraw your consent, we delete it, unless the law requires us to keep it.</p>
      </section>

      <section>
        <h2>9. Your rights</h2>
        <p>Under the GDPR you have the right to access (Art. 15), correction (Art. 16), deletion (Art. 17), restriction of processing (Art. 18), data portability (Art. 20) and to object (Art. 21). You can withdraw consent at any time with effect for the future (Art. 7(3) GDPR). To use your rights, simply email <Mail />.</p>
        <div className="legal-box">
          <strong>Right to object (Art. 21 GDPR)</strong>
          <p>Where we process data based on legitimate interests (Art. 6(1)(f) GDPR), you can object at any time for reasons arising from your particular situation. We will then stop, unless we can show compelling legitimate grounds or the processing is needed for legal claims.</p>
        </div>
      </section>

      <section>
        <h2>10. Right to complain to a supervisory authority</h2>
        <p>You have the right to complain to a data protection supervisory authority (Art. 77 GDPR). The authority responsible for us is:</p>
        <Authority />
      </section>

      <section>
        <h2>11. Data security</h2>
        <p>We use appropriate technical and organisational measures to protect your personal data against loss, misuse and unauthorised access. Our website uses an encrypted connection (HTTPS).</p>
      </section>

      <section>
        <h2>12. Automated decisions and changes</h2>
        <p>We do not use automated decision-making or profiling (Art. 22 GDPR). We update this policy when our website or services change; the version published here applies.</p>
      </section>
    </>
  );
}

export function Privacy() {
  const [params, setParams] = useSearchParams();
  const en = params.get('lang') === 'en';
  const toggle = (
    <div className="lang-toggle" role="group" aria-label="Language">
      <button type="button" className={en ? '' : 'on'} onClick={() => setParams({}, { replace: true })} lang="de">Deutsch</button>
      <button type="button" className={en ? 'on' : ''} onClick={() => setParams({ lang: 'en' }, { replace: true })} lang="en">English</button>
    </div>
  );
  return (
    <LegalLayout path="/privacy" title={en ? 'Privacy Policy' : 'Datenschutzerklärung'} subtitle={en ? 'Datenschutzerklärung' : 'Privacy Policy'}
      updated={en ? `Last updated: ${PROCESSING.updated.en}` : `Stand: ${PROCESSING.updated.de}`} actions={toggle} lang={en ? 'en' : 'de'}>
      {en ? <PrivacyEN /> : <PrivacyDE />}
    </LegalLayout>
  );
}

export function Impressum() {
  return (
    <LegalLayout path="/impressum" title="Impressum" subtitle="Legal notice" lang="de">
      <section>
        <h2>Angaben gemäß § 5 DDG</h2>
        <p>
          {COMPANY.name}<br />
          {lines(COMPANY.address, 'address')}
        </p>
        <p>Vertreten durch die Gesellschafter / Represented by the partners:<br />{COMPANY.representatives.join(', ')}</p>
      </section>
      <section>
        <h2>Kontakt / Contact</h2>
        <p>
          E-Mail: <a className="link" href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a><br />
          {COMPANY.phone && <>Telefon / Phone: {COMPANY.phone}<br /></>}
          Kontaktseite / Contact page: <Link className="link" to={COMPANY.contactPage}>Help Center – Contact us</Link><br />
          Website: <a className="link" href={COMPANY.website}>{COMPANY.website.replace('https://', '')}</a>
        </p>
      </section>
      {COMPANY.register && <section><h2>Registereintrag / Register entry</h2><p>{COMPANY.register}</p></section>}
      {COMPANY.vatId && <section><h2>Umsatzsteuer-ID / VAT ID</h2><p>Umsatzsteuer-Identifikationsnummer gemäß § 27a UStG: {COMPANY.vatId}</p></section>}
      {COMPANY.contentResponsible && (
        <section>
          <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
          <p>{COMPANY.contentResponsible}, Anschrift wie oben</p>
        </section>
      )}
    </LegalLayout>
  );
}
