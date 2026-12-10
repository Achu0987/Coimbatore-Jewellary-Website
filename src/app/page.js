import Booking from "@/components/Booking";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Photo from "@/components/Photo";
import { AddToVisit, VisitProvider } from "@/components/Visit";
import { photoCredits, site } from "@/lib/site";

const half = "(max-width: 799px) 100vw, 50vw";

export default function Home() {
  return (
    <VisitProvider>
      <a className="skip" href="#temple">Skip to collections</a>
      <Header />
      <main>
        <Hero />

        <section id="temple" className="temple">
          <div className="temple-portrait">
            <Photo name="temple" widths={[800, 1600]} width={1600} height={2400} sizes={half}
              alt="A woman in a mustard silk saree holding a long temple necklace, with Lakshmi coins and pendants in gold" />
          </div>
          <div className="temple-side">
            <div className="temple-text">
              <h2>Temple gold</h2>
              <p>
                This style began as ornament for the deities of South Indian temples. Dancers wore it, then
                brides. Look closely and you will find Lakshmi seated in the pendant and a row of small
                coins along the chain.
              </p>
              <AddToVisit item="Temple jewellery" />
            </div>
            <div className="temple-set">
              <Photo name="lakshmi" widths={[800, 1400]} width={1400} height={1750} sizes={half}
                alt="Two gold Lakshmi necklaces and a pair of bell earrings displayed on black velvet" />
            </div>
          </div>
        </section>

        <section id="diamonds" className="diamonds">
          <div className="diamonds-ring">
            <Photo name="ring" widths={[900, 1800]} width={1800} height={1800} sizes="(max-width: 799px) 130vw, 84vw"
              alt="A round solitaire diamond ring reflected on a black surface" />
          </div>
          <div className="diamonds-text">
            <h2>Diamonds</h2>
            <p>
              Try the ring on and walk to the daylight. A well-cut stone stays bright away from the
              counter lamps.
            </p>
            <p>
              Then ask for its grading report. It lists the cut, colour, clarity and carat weight, so you
              can compare two stones fairly.
            </p>
            <AddToVisit item="Diamonds" />
          </div>
        </section>

        <section id="everyday" className="everyday">
          <h2>Gold for an ordinary Tuesday</h2>
          <figure>
            <div className="open">
              <Photo name="bangles" widths={[900, 1800]} width={1800} height={1203} sizes="(max-width: 799px) 100vw, 64vw"
                alt="A stack of patterned gold bangles on dark cloth" />
            </div>
            <figcaption>
              <h3>Valayal <span lang="ta">வளையல்</span></h3>
              <p>Gold bangles, worn in pairs or by the armful.</p>
              <AddToVisit item="Gold bangles" />
            </figcaption>
          </figure>
          <figure>
            <div className="open">
              <Photo name="anklet" widths={[700, 1200]} width={1200} height={1800} sizes="(max-width: 799px) 100vw, 32vw"
                alt="A silver anklet worn with a red and gold saree" />
            </div>
            <figcaption>
              <h3>Kolusu <span lang="ta">கொலுசு</span></h3>
              <p>Silver anklets, from a plain chain to a row of bells.</p>
              <AddToVisit item="Silver anklets" />
            </figcaption>
          </figure>
        </section>

        <section className="before">
          <div className="before-text">
            <h2>Bring the saree</h2>
            <p className="lead">Gold looks different against every silk. A little preparation makes the visit count.</p>
            <dl>
              <div>
                <dt>The saree and blouse</dt>
                <dd>The neckline decides how high the first necklace sits. A photograph helps if the blouse is still with the tailor.</dd>
              </div>
              <div>
                <dt>Family pieces</dt>
                <dd>Bring any jewellery you already plan to wear, so you can match the new gold to its colour.</dd>
              </div>
              <div>
                <dt>A bangle that fits</dt>
                <dd>It is the quickest way to find your size, or the size of someone you are buying for.</dd>
              </div>
              <div>
                <dt>The BIS Care app</dt>
                <dd>Hallmarked gold in India carries the BIS mark, its purity and a six-character HUID code. Type the code into the app to check the piece.</dd>
              </div>
            </dl>
          </div>
          <div className="before-photo open">
            <Photo name="saree" widths={[800, 1400]} width={1400} height={2100} sizes={half}
              alt="A woman in an orange and gold silk saree sitting on a wooden swing" />
          </div>
        </section>

        <section id="visit" className="visit">
          <div className="visit-photo">
            <Photo name="hands" widths={[900, 1800]} width={1800} height={1200} sizes="(max-width: 799px) 100vw, 90vw"
              alt="Hands with henna, gold bangles and rings resting on a silk saree" />
          </div>
          <div className="visit-form">
            <h2>Come and try it on</h2>
            <Booking />
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-top">
          <p className="lead">{site.name} is named for the river that runs through {site.city}.</p>
          <ul>
            <li><a href="#wedding">Wedding</a></li>
            <li><a href="#temple">Temple</a></li>
            <li><a href="#diamonds">Diamonds</a></li>
            <li><a href="#everyday">Everyday</a></li>
          </ul>
          <address>
            {site.address || `${site.city}, Tamil Nadu`}
            {site.hours && <><br />{site.hours}</>}
            {site.phone && <><br /><a href={`tel:${site.phone}`}>{site.phone}</a></>}
            <br /><a href="#visit">Book a store visit</a>
          </address>
        </div>
        <p className="footer-name" lang="ta">{site.nameTamil}</p>
        <p className="credits">
          Photographs from Pexels:{" "}
          {photoCredits.map(([label, id], i) => (
            <span key={id}>{i > 0 && ", "}<a href={`https://www.pexels.com/photo/${id}/`}>{label}</a></span>
          ))}
        </p>
      </footer>
    </VisitProvider>
  );
}
